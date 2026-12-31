"""Art test: one painted portrait, three camera shots."""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "engine"))
import puppet
P = dict(art="hood", eyes=[(368, 602, 66, 38), (548, 630, 66, 38)], mouth=(430, 757, 84, 40), root=(430, 420), reach=430)
SHOTS = {
    "a": {**P, "cam": ((430, 640, 1.03), (430, 640, 1.22))},
    "b": {**P, "cam": ((440, 692, 1.9), (446, 690, 2.12))},
    "c": {**P, "cam": ((430, 690, 1.5), (430, 640, 1.1)), "wind": 1.8},
}
puppet.run(SHOTS, lambda scene, t, dur, line: (scene, t / dur), HERE / "art")
