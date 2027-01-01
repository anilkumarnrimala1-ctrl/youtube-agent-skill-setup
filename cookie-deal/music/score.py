# the score is generated from music/cues.json by the kit's score_cues.py (run from the project folder)
import os, runpy
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
K = next(p for p in [os.environ.get('KIT', ''), os.path.expanduser('~/stick3d-kit'), '/home/user/stick3d-kit'] if p and os.path.exists(p + '/score_cues.py'))
runpy.run_path(K + '/score_cues.py', run_name='__main__')
