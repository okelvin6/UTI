# INTENSIVA (etapa 1)

App offline para o internato de UTI. Funciona no PC e no iPad depois de instalado.

## Privacidade
- Pacientes, evoluções, agenda e plantões ficam só no aparelho (IndexedDB do navegador). Nada vai para o site nem para o GitHub.
- Use só leito e iniciais.
- Para levar os dados de um aparelho ao outro: Backup > senha > Exportar. No outro aparelho: Backup > mesma senha > Importar. A importação junta os dados e mantém a versão mais recente de cada item.

## Testar no PC agora (sem publicar)
Precisa de um servidor local (o modo offline não funciona abrindo o arquivo direto):
    cd intensiva-app
    python -m http.server 8000
Depois abra http://localhost:8000

## Arquivos
- index.html, styles.css, app.js: interface
- db.js: armazenamento local e backup criptografado (AES-GCM, senha via PBKDF2)
- meds-data.js: base de medicamentos (rascunho para estudo; revisar)
- calc.js: calculadoras (SOFA-2, Glasgow, RASS, drogas em BIC, VM, gasometria, sódio, renal, nutrição)
- sw.js: guarda o app para uso offline (mudar VERSION a cada atualização)
