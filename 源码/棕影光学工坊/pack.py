"""Pack edited projection and camera workshop assets into the offline game."""
from pathlib import Path as P
import os
os.chdir(P(__file__).resolve().parent)
mod=P('runtime.in').read_text()+P('studios.in').read_text()+P('decks.in').read_text()+"""
   return {review,source,panels,boards,teaJars,press,sync,theatre,glassRig,dusk,archive,session,spinFrame,bay,pictures,decks}
 }
 return {create}
})();
"""
P('../filmHarbor45.js').write_text(mod.replace('/*palm45*/null',P('work/assets45.txt').read_text()))
