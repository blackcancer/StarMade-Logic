"""Structural regression tests against the exact user-provided smooth pack."""
import hashlib
import json
import subprocess
import sys
import unittest
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'assets/icons/logic'
MANIFEST = json.loads((ASSETS / 'manifest.json').read_text())
NS = '{http://www.w3.org/2000/svg}'
PREFIX = 'StarMade-Logic-SVG-2026-09-23/'


def shape_record(e):
    r={'tag':e.tag.rsplit('}',1)[-1],'attributes':dict(e.attrib)}
    if list(e):r['children']=[shape_record(c) for c in e]
    return r


class SmoothAssets(unittest.TestCase):
    def test_source_archive_fingerprint(self):
        p=ROOT/'source'/MANIFEST['sourceArchive']
        self.assertEqual(hashlib.sha256(p.read_bytes()).hexdigest(),MANIFEST['sourceSha256'])

    def test_all_source_variants_are_byte_identical(self):
        with zipfile.ZipFile(ROOT/'source'/MANIFEST['sourceArchive']) as z:
            for entry in MANIFEST['textures']:
                actual=(ASSETS/entry['sourceVariantPath']).read_bytes()
                self.assertEqual(actual,z.read(PREFIX+entry['sourcePath']))
                self.assertEqual(hashlib.sha256(actual).hexdigest(),entry['sourceSha256'])

    def test_all_master_geometries_match_each_associated_source(self):
        by_id={t['textureId']:t for t in MANIFEST['textures']}
        for symbol in MANIFEST['symbols']:
            master=ET.parse(ASSETS/symbol['masterPath']).getroot()
            actual=[shape_record(c) for c in master if c.tag not in {NS+'title',NS+'desc'}]
            self.assertEqual(actual,symbol['geometry']['elements'])
            for tid in symbol['textureIds']:
                source=ET.parse(ASSETS/by_id[tid]['sourceVariantPath']).getroot()
                reference=[shape_record(c) for c in source if c.tag not in {NS+'title',NS+'desc'}]
                self.assertEqual(actual,reference)
                for key,value in symbol['geometry']['attributes'].items():
                    self.assertEqual(master.attrib[key],value)
                    self.assertEqual(source.attrib[key],value)

    def test_all_svg_files_parse_without_executable_or_embedded_content(self):
        for path in ASSETS.rglob('*.svg'):
            raw=path.read_text()
            self.assertNotIn('<!DOCTYPE',raw)
            self.assertNotIn('<!ENTITY',raw)
            for e in ET.fromstring(raw).iter():
                self.assertNotIn(e.tag.rsplit('}',1)[-1],{'image','script','foreignObject','text','font','style'})
                for key,value in e.attrib.items():
                    self.assertFalse(key.lower().startswith('on'))
                    self.assertNotIn('href',key)
                    self.assertNotIn('url(',value.lower())
                    self.assertNotIn('data:',value.lower())

    def test_master_symbols_have_no_fixed_color_or_pixelated_rendering(self):
        for symbol in MANIFEST['symbols']:
            svg=ET.parse(ASSETS/symbol['masterPath']).getroot()
            self.assertEqual(svg.attrib['viewBox'],'0 0 64 64')
            self.assertNotIn('color',svg.attrib)
            self.assertNotIn('crispEdges',ET.tostring(svg,encoding='unicode'))
            self.assertNotIn('pixelated',ET.tostring(svg,encoding='unicode'))

    def test_sprite_retains_each_master_and_no_duplicate_ids(self):
        sprite=ET.parse(ASSETS/'sprite.svg').getroot()
        ids=[e.attrib['id'] for e in sprite.iter() if 'id' in e.attrib]
        self.assertEqual(len(ids),len(set(ids)))
        self.assertEqual(len(ids),16)
        by_key={e.attrib['id']:e for e in sprite}
        for symbol in MANIFEST['symbols']:
            node=by_key[symbol['spriteId']]
            self.assertEqual([shape_record(e) for e in node],symbol['geometry']['elements'])

    def test_generated_outputs_are_reproducible(self):
        def hashes():
            return {p.relative_to(ASSETS).as_posix():hashlib.sha256(p.read_bytes()).hexdigest()
                    for p in ASSETS.rglob('*') if p.is_file()}
        before=hashes()
        result=subprocess.run([sys.executable,str(ROOT/'tools/build_icons.py')],capture_output=True,text=True)
        self.assertEqual(result.returncode,0,result.stderr)
        self.assertEqual(before,hashes())


if __name__=='__main__':unittest.main()
