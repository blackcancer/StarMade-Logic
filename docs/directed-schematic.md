# Directed StarMade relationships

The schematic represents recorded controller → target relationships. It is not
an electrically continuous net: A → B and A → C do not imply B → C or C → B.
A recorded reverse relationship remains a separate link.

Every routed relationship has an arrow. Source colours and shared source
corridors identify fan-out from one controller, not bidirectional connectivity.
There are no electrical junction dots. Each symbol retains one logical input
and output contact with no fixed connection capacity.

Arrow placement uses the last independent stretch available, excluding shared
segments, symbol selection footprints and crossing clearance. If the geometry
has no such stretch, the longest segment still carries its direction. Impossible
routes retain the existing explicit warning rather than crossing a symbol.

Hover follows one recorded relationship, including its complete shared source
corridor and its direction arrow. A temporary overlay keeps the path visible
above other wire halos; leaving the diagram removes it. The authored graph,
simulation and component selection are unaffected.

Acceptance covers OR18 → NOT10, OR18 → SW14 and SW14 → OR18 independently,
with no invented NOT10 ↔ SW14 relationship. Existing geometry acceptance also
covers fan-in, fan-out, diamonds, feedback loops, obstacles, off-grid coordinates,
translations and opaque reference changes. Public and standalone editions use
the same presentation code.
