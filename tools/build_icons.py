"""Build deduplicated, smooth SVG assets without changing user-supplied geometry.

The input archive is preserved byte-for-byte under source/. Only the 26 reviewed
smooth icons are used. No raster tracing, fitting or outline editing occurs.
"""
from __future__ import annotations

import hashlib
import json
import re
import zipfile
from collections import defaultdict
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "source/StarMade-Logic-SVG-2026-09-23.zip"
ASSETS = ROOT / "assets/icons/logic"
PREFIX = "StarMade-Logic-SVG-2026-09-23/"
NS = "http://www.w3.org/2000/svg"
ET.register_namespace("", NS)
EXPECTED_SOURCE_SHA = "65f34b6b8f0e9606b8ec1831ae12bc22b7c504a6e594e4caaaee79809190d47b"
SHAPES = {"path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "g"}
METADATA = {"title", "desc"}


def local_name(tag: str) -> str:
    """Return an XML local name."""
    return tag.rsplit("}", 1)[-1]


def shape_record(element: ET.Element) -> dict:
    """Extract a reviewed shape without changing any drawing attribute."""
    tag = local_name(element.tag)
    if tag not in SHAPES:
        raise ValueError(f"Unexpected drawing element: {tag}")
    if element.text and element.text.strip():
        raise ValueError("Text nodes are not allowed inside drawing elements")
    for key, value in element.attrib.items():
        if key.lower().startswith("on") or key in {"href", "style", "id", "class"}:
            raise ValueError(f"Unexpected SVG attribute: {key}")
        if "url(" in value.lower() or "data:" in value.lower():
            raise ValueError("External or embedded resources are not allowed")
    record = {"tag": tag, "attributes": dict(element.attrib)}
    if list(element):
        record["children"] = [shape_record(child) for child in element]
    return record


def shape_element(record: dict) -> ET.Element:
    """Recreate one XML element from its unchanged shape attributes."""
    element = ET.Element(f"{{{NS}}}{record['tag']}", record["attributes"])
    for child in record.get("children", []):
        element.append(shape_element(child))
    return element


def serialized(element: ET.Element) -> str:
    """Serialize a standalone SVG or sprite."""
    return ET.tostring(element, encoding="unicode") + "\n"


def main() -> None:
    """Validate, deduplicate and write deterministic assets and runtime metadata."""
    sha = hashlib.sha256(SOURCE.read_bytes()).hexdigest()
    if sha != EXPECTED_SOURCE_SHA:
        raise ValueError("Source archive differs from the reviewed source fingerprint")
    with zipfile.ZipFile(SOURCE) as archive:
        info = json.loads(archive.read(PREFIX + "smooth/manifest.json"))
        original = json.loads(archive.read(PREFIX + "manifest.json"))
        by_id = {entry["id"]: entry for entry in original["icons"]}
        groups = defaultdict(list)
        entries = []
        variants = ASSETS / "state-variants"
        symbols_dir = ASSETS / "symbols"
        variants.mkdir(parents=True, exist_ok=True)
        symbols_dir.mkdir(parents=True, exist_ok=True)
        for item in sorted(info["icons"], key=lambda entry: entry["id"]):
            filename = item["filename"]
            if not re.fullmatch(r"[0-9a-z-]+\.svg", filename):
                raise ValueError("Unexpected source filename")
            data = archive.read(PREFIX + "smooth/" + filename)
            if b"<!DOCTYPE" in data or b"<!ENTITY" in data:
                raise ValueError("DTD declarations are not allowed")
            svg = ET.fromstring(data)
            if svg.tag != f"{{{NS}}}svg" or svg.attrib.get("viewBox") != "0 0 64 64":
                raise ValueError("Unexpected SVG root or coordinate system")
            roots = dict(svg.attrib)
            for key in ("width", "height", "viewBox", "color", "role", "aria-labelledby"):
                roots.pop(key, None)
            if set(roots) != {"fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"}:
                raise ValueError("Unexpected root presentation attributes")
            shapes = [shape_record(child) for child in svg if local_name(child.tag) not in METADATA]
            geometry = {"attributes": roots, "elements": shapes}
            signature = json.dumps(geometry, sort_keys=True, separators=(",", ":"))
            groups[signature].append(item["id"])
            (variants / filename).write_bytes(data)
            original_entry = by_id[item["id"]]
            key = original_entry["slug"]
            if not re.fullmatch(r"[a-z][a-z0-9-]*", key):
                raise ValueError("Unsafe symbol key")
            entries.append({
                "textureId": item["id"], "key": key,
                "palette": original_entry["color"], "color": svg.attrib["color"],
                "sourcePath": "smooth/" + filename,
                "sourceSha256": hashlib.sha256(data).hexdigest(),
                "sourceVariantPath": "state-variants/" + filename,
                "geometrySha256": hashlib.sha256(signature.encode()).hexdigest(),
                "geometry": geometry,
            })
        by_texture = {entry["textureId"]: entry for entry in entries}
        symbols = []
        sprite = ET.Element(f"{{{NS}}}svg")
        for texture_ids in groups.values():
            representative = by_texture[texture_ids[0]]
            key = representative["key"]
            if any(by_texture[tid]["key"] != key for tid in texture_ids):
                raise ValueError("Different source keys share geometry; manual review required")
            label = key.replace("-", " ")
            geometry = representative["geometry"]
            master = ET.Element(f"{{{NS}}}svg", {
                "viewBox": "0 0 64 64", "width": "64", "height": "64",
                **geometry["attributes"], "role": "img", "aria-label": label,
            })
            ET.SubElement(master, f"{{{NS}}}title").text = label
            for record in geometry["elements"]:
                master.append(shape_element(record))
            (symbols_dir / (key + ".svg")).write_text(serialized(master), encoding="utf-8")
            symbol = ET.SubElement(sprite, f"{{{NS}}}symbol", {
                "id": "sml-" + key, "viewBox": "0 0 64 64", **geometry["attributes"],
            })
            for record in geometry["elements"]:
                symbol.append(shape_element(record))
            symbols.append({
                "key": key, "label": label, "viewBox": "0 0 64 64",
                "textureIds": texture_ids, "masterPath": "symbols/" + key + ".svg",
                "spriteId": "sml-" + key, "geometry": geometry,
                "geometrySha256": representative["geometrySha256"],
            })
        (ASSETS / "sprite.svg").write_text(serialized(sprite), encoding="utf-8")
        for entry in entries:
            entry.pop("geometry")
        manifest = {
            "schemaVersion": 1, "packageVersion": "0.3.0", "viewBox": "0 0 64 64",
            "sourceArchive": SOURCE.name, "sourceSha256": sha,
            "symbolCount": len(symbols), "textureCount": len(entries),
            "identityPolicy": "Texture IDs are not block IDs. Labels do not select geometry.",
            "statePolicy": (
                "Blue and orange are state palettes of a shared symbol. No ON/OFF direction is inferred; "
                "supply the actual state-resolved texture ID from the matching native configuration/renderer."
            ),
            "geometryPolicy": "User-supplied smooth paths and all shape attributes are unchanged.",
            "symbols": symbols, "textures": entries,
        }
        text = json.dumps(manifest, indent=2, ensure_ascii=True) + "\n"
        (ASSETS / "manifest.json").write_text(text, encoding="utf-8")
        (ASSETS / "manifest.js").write_text(
            "/** @fileoverview Generated smooth SVG metadata; rebuild with tools/build_assets.py. */\n"
            "export const LOGIC_SVG_MANIFEST = " + text.rstrip() + ";\n", encoding="utf-8"
        )
        print(f"Built {len(symbols)} unchanged master geometries from {len(entries)} smooth state variants.")
        print(f"Source SHA-256: {sha}")


if __name__ == "__main__":
    main()
