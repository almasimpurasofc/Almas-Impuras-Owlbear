"""Cronometrar o desenho da Palma em superfície raster local, sem usar rede nem alterar o shader.
Na raiz da candidata, executar com python palma-skia.py /caminho/backup.
"""
import json, sys, random, time, subprocess, hashlib, statistics
import skia

def obter(pasta):
    programa = """
      import {janelasTrevas} from './src/vfx-trevas.js';
      const sims=[];
      for(const [grau,dpi] of [[1,150],[2,75],[2,150]]){
        const n='Palma de Thenebris '+(grau===1?'I':'II');
        const [j]=janelasTrevas({n},{destinos:[{x:0,y:0}],area:{R:grau}},dpi);
        const amostras=[];
        for(let k=0;k*1000/60<j.ms;k++){
          const prog=k*1000/60/j.ms;
          const x={uniforms:[{name:'batidas'}]};
          j.mover(x,prog);
          amostras.push({...j.uni,prog,budget:10,batidas:x.uniforms[0].value});
        }
        sims.push({grau,lado:j.lado,ms:j.ms,shader:j.shader,amostras});
      }
      console.log(JSON.stringify(sims));
    """
    return subprocess.check_output(['node','--input-type=module','-e',programa], cwd=pasta)

dados=obter('.')
assert dados==obter(sys.argv[1]), 'Os shaders ou parâmetros mudaram'
saida={'sha256':hashlib.sha256(dados).hexdigest(),'skia':skia.__version__,'cenarios':[]}
for caso in json.loads(dados):
    lado=caso['lado']
    efeito=skia.RuntimeEffect.MakeForShader(caso['shader'])
    superficie=skia.Surface(lado,lado)
    tela=superficie.getCanvas()
    area=skia.Rect.MakeWH(lado,lado)
    tintas=[]
    for amostra in caso['amostras']:
        programa=skia.RuntimeShaderBuilder(efeito)
        for nome,v in amostra.items():
            programa.setUniform(nome,tuple(map(float,v.values())) if isinstance(v,dict) else float(v))
        tintas.append(skia.Paint(Shader=programa.makeShader()))
    tempos=[[] for _ in tintas]
    ordem=list(range(len(tintas)))
    sorteio=random.Random(322)
    for rodada in range(6):
        if rodada:sorteio.shuffle(ordem)
        for i in ordem:
            tela.clear(0)
            t0=time.thread_time_ns()
            tela.drawRect(area,tintas[i])
            dt=time.thread_time_ns()-t0
            if rodada:tempos[i].append(dt/1e6)
    saida['cenarios'].append(dict(grau=caso['grau'],lado=lado,duracao=caso['ms'],
        quadros=[{'t':round(a['prog'],5),'ms':round(statistics.median(ts),4)} for a,ts in zip(caso['amostras'],tempos)]))
print(json.dumps(saida,indent=2))
