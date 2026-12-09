import re, subprocess, sys, pathlib
# Runs blocks separated by "-- @name" and saves psql output to out/<name>.txt
src = pathlib.Path(sys.argv[1]).read_text()
db = sys.argv[2] if len(sys.argv) > 2 else 'dokan'
out = pathlib.Path('out'); out.mkdir(exist_ok=True)
for m in re.finditer(r'-- @(\S+)\n(.*?)(?=\n-- @|\Z)', src, re.S):
    name, sql = m.group(1), m.group(2).strip()
    r = subprocess.run(['psql', '-X', '-h', 'localhost', '-U', 'postgres', '-d', db, '-P', 'pager=off'],
                       input=sql, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    txt = r.stdout
    (out / f'{name}.txt').write_text(txt)
    print(f'===== {name}\n{txt}')
