# DOSI Hub — Portal de projetos académicos

**Desenvolvimento e Operações em Sistemas de Informação (DOSI) · 2026/2027**  
CTeSP Tecnologias e Programação de Sistemas de Informação · Universidade Politécnica de Portalegre

## 1. Identificação do grupo

| Elemento | Número de aluno | GitHub | Destino |
|---|---|---|---|
| Francisco  | 27100 | FranciscoMicaelo | VM01 |
| Miguel  | 27093 | 27093-Miguel | VM02 |
| Diego | 27099 | 27099-Diego | VM03 |

Os números sugeridos correspondem aos identificadores das contas GitHub e devem ser confirmados. Os campos entre parênteses retos devem ser preenchidos antes da entrega.

Repositório: <https://github.com/FranciscoMicaelo/dosi08-portal>  
Imagem: `ghcr.io/franciscomicaelo/dosi08-portal:main`  
Tag Git de entrega: `entrega-v1.0` (confirmar publicação)  
SHA completo da entrega: [preencher]  
Digest da imagem da entrega: [preencher com o valor do resumo do workflow]

## 2. Objetivo e funcionalidades

O projeto demonstra o percurso automático entre uma alteração ao código e a sua disponibilização em três máquinas virtuais independentes. A aplicação é um catálogo de projetos académicos fictícios em HTML, CSS e JavaScript, baseado no projeto inicial da Ficha de Trabalho 08, com funcionalidades próprias acrescentadas pelo grupo.

- Listagem e contagem de projetos.
- Pesquisa por título e categoria, sem distinguir maiúsculas e minúsculas e ignorando espaços exteriores.
- Adição de projetos através de formulário. O título, depois de `trim()`, deve ter entre 3 e 80 caracteres. Categorias: Web, JavaScript, Redes, Bases de dados e DevOps. Estados: Planeado, Em curso e Concluído.
- Filtro por estado, combinado com a pesquisa.
- Estatísticas globais: total, concluídos, em curso e planeados. A contagem da lista corresponde aos resultados filtrados; as estatísticas correspondem a todo o catálogo.
- Identificação da versão através de `/versao.json` (SHA completo) e apresentação abreviada na interface.

A aplicação é estática e os projetos adicionados ficam em memória no browser. Não existe base de dados nem persistência partilhada; recarregar a página repõe os dados iniciais. A sincronização das VMs refere-se à versão do software, não aos projetos inseridos pelo visitante.

## 3. Arquitetura

```mermaid
flowchart TD
  A[VS Code e Git: três alunos] --> B[GitHub: branch e Pull Request]
  B --> C[Revisão por colega e CI]
  C -->|Integração em main| D[GitHub Actions: build multi-arquitetura]
  D --> E[GHCR: imagem main e sha-commit]
  E --> F[VM01 Francisco]
  E --> G[VM02 Miguel]
  E --> H[VM03 Diego]
  F --> I[Docker Compose e NGINX]
  G --> J[Docker Compose e NGINX]
  H --> K[Docker Compose e NGINX]
```

As VMs Alpine Linux correm no VirtualBox, em bridge e com DHCP. Cada VM consulta o GHCR através do cron, sem receber ligações iniciadas pelo GitHub. O portal é servido pelo NGINX na porta 80 do contentor, publicada na porta 8088 da VM. O workflow constrói variantes `linux/amd64` e `linux/arm64` para suportar os diferentes processadores do grupo.

## 4. Estrutura do projeto

| Caminho | Finalidade |
|---|---|
| `site/` | HTML, CSS, lógica do catálogo e ligação ao DOM |
| `site/catalogo.js` | Funções de pesquisa, contagem, adição, filtro e estatísticas |
| `site/app.js` | Eventos, renderização e consulta da versão |
| `tests/` | Testes automáticos com Node.js |
| `scripts/` | Servidor de desenvolvimento e build |
| `dist/` | Resultado gerado pelo build; não é versionado |
| `Dockerfile` | Construção em duas fases: Node.js e NGINX |
| `nginx.conf` | Configuração do servidor HTTP |
| `compose.vm.yaml` | Configuração de execução e mapeamento de portas |
| `.github/workflows/ci-cd.yml` | Pipeline de CI e entrega |
| `pipeline/` | Modelo inicial do workflow da Ficha 08 |
| `vm/configurar.sh` | Instalação do atualizador e cron |
| `vm/atualizar.sh` | Download, verificação, deploy e tentativa de rollback |
| `registo.md` | Registo das evidências |

## 5. Desenvolvimento e testes locais

Requisitos: Git, Node.js 24 ou posterior, npm, VS Code ou outro editor e browser. Não são necessárias dependências npm externas no projeto atual.

```bash
git clone https://github.com/FranciscoMicaelo/dosi08-portal.git
cd dosi08-portal
node --version
npm --version
npm run dev
```

Abrir <http://127.0.0.1:8080> no browser do computador. Terminar o servidor com Ctrl+C. Noutro terminal, executar:

```bash
npm run check
npm test
npm run build
```

`check` valida sintaxe, `test` verifica comportamento e `build` prepara `dist/`, incluindo `versao.json`. Foram previstos oito testes da base e seis de cada uma das duas contribuições (20 no total); registar o número efetivo e a saída de `npm test` na versão entregue. Os testes cobrem contagem, pesquisa, preservação da lista original, estrutura HTML e funcionalidades próprias, incluindo casos válidos, inválidos e de limite. Não confundir a aprovação da sintaxe com a aprovação dos testes.

## 6. Colaboração e pipeline

Cada alteração deve ser desenvolvida num ramo próprio, enviada para o GitHub e integrada após revisão de outro elemento e aprovação da CI. O revisor obtém o ramo, executa os testes e consulta as diferenças. A proteção de `main` deve exigir PR, aprovação, checks aprovados e nova revisão após alterações; confirmar as regras efetivas no GitHub.

Exemplo de trabalho no VS Code:

```bash
git switch main
git pull --ff-only origin main
git switch -c feature/nova-alteracao
# Editar os ficheiros
npm run check
npm test
npm run build
git add site/index.html
git commit -m "Atualiza apresentacao"
git push -u origin feature/nova-alteracao
```

Criar uma PR com destino `main`. Após a integração, todos executam `git switch main`, `git pull --ff-only origin main` e `git rev-parse HEAD`, e verificam que `git status` está limpo.

O job `validar` corre em Ubuntu no GitHub Actions e executa check, test e build. O job `publicar-imagem` depende de `validar` e só publica num push para `main`. Usa QEMU, Buildx e o token automático do GitHub com permissão de escrita de pacotes. Publica `:main` e `:sha-<SHA>` e fornece o digest no resumo. Uma PR com falha não publica uma nova imagem aprovada. O Dockerfile repete as verificações durante a construção e transfere apenas os ficheiros preparados para a imagem final NGINX. O healthcheck HTTP da imagem verifica `/versao.json`.

## 7. Configuração padrão de uma VM (Alpine Linux)

Executar como root na consola da VM, depois de instalar Alpine, configurar bridge/DHCP e confirmar acesso à rede. Ativar o repositório `community` do Alpine, se necessário.

```sh
ip -4 addr show eth0
ip route
ping -c 4 1.1.1.1
apk update
apk add docker docker-cli-compose curl git util-linux
rc-update add docker default
rc-service docker start
docker version
docker compose version
command -v flock
docker run --rm hello-world
```

Obter o projeto e a imagem:

```sh
git clone https://github.com/FranciscoMicaelo/dosi08-portal.git
cd dosi08-portal
docker pull ghcr.io/franciscomicaelo/dosi08-portal:main
sh vm/configurar.sh ghcr.io/franciscomicaelo/dosi08-portal
sh /opt/dosi08/atualizar.sh
```

O pacote público não exige credenciais. Se o registo for privado, o utilizador deverá autenticar-se com uma credencial própria autorizada para leitura de pacotes (`docker login ghcr.io`), sem guardar tokens no Git nem nos logs. O script espera o nome sem tag e em minúsculas.

O instalador copia os ficheiros para `/opt/dosi08`, configura o cron a cada minuto e ativa o serviço. A execução manual do atualizador é apenas para a primeira publicação. Se o cron já tiver publicado a imagem, pode aparecer `SEM ALTERAÇÕES`.

```sh
crontab -l
rc-service crond status
docker ps
curl -fsS http://127.0.0.1:8088/versao.json
curl -fsS http://127.0.0.1:8088/
tail -n 20 /var/log/dosi08.log
```

Resultados esperados: cron iniciado, contentor disponível, JSON com o SHA completo e HTML da aplicação. No browser do host, usar `http://IP_REAL_DA_VM:8088`. O IP é obtido com `ip -4 addr show eth0`. Não é necessário encaminhamento no router.

## 8. Deploy automático e recuperação

O `atualizar.sh` adquire um bloqueio não bloqueante (`flock`), descarrega `:main`, obtém o ID local da imagem e o SHA de revisão, identifica a imagem do contentor atual e compara os IDs. Se coincidirem, termina sem recriar o serviço. Caso contrário, executa Compose com a referência escolhida, sem novos pulls, e espera pela saúde do serviço. Confirma via HTTP o SHA esperado e a página principal. Se falhar, tenta repor a imagem anterior pelo ID local. A confirmação do rollback deve incluir um novo pedido HTTP e o log. A PR #4 corrigiu a utilização de `RepoDigests`, cuja lista podia estar vazia.

A imagem anterior deve continuar disponível no Docker local. Não executar limpezas de imagens durante as experiências. A política `restart: unless-stopped` é diferente do rollback implementado pelo script. O cron pode voltar a tentar uma imagem defeituosa até a publicação ser corrigida.

## 9. Integração no servidor do docente

O docente pode usar uma VM Alpine limpa e seguir a secção 7 sem alterar o workflow: o destino procura as imagens no registo. A configuração padrão utiliza imagem indicada como argumento, porta 8088, pasta `/opt/dosi08`, instância Compose `dosi08` e intervalo de um minuto.

**Limitação da versão consultada:** o instalador atual não recebe todos estes valores como parâmetros. O procedimento abaixo documenta uma adaptação local para uma instância distinta, sem alterar a instalação dos alunos. Deve ser validado numa VM limpa antes da entrega; não foi executado neste documento. Se a equipa parametrizar os scripts por PR, atualizar estas instruções para utilizar a interface final.

### 9.1. Preparar um destino independente (exemplo: porta 8090, intervalo 5 minutos)

Depois da preparação de Linux/Docker na secção 7, clonar o repositório numa VM limpa. Executar como root, na raiz do clone, numa sessão shell. Não executar `configurar.sh` para esta instância alternativa. Escolher uma porta livre, uma pasta ainda inexistente e um nome de projeto Compose exclusivo. Neste exemplo são usados nomes simples sem espaços.

```sh
IMAGEM=ghcr.io/franciscomicaelo/dosi08-portal
PASTA=/opt/dosi-docente
INSTANCIA=dosi-docente
PORTA=8090
INTERVALO=5
LOG=/var/log/dosi-docente.log

# Confirmar que a pasta, instância e porta estão livres antes de prosseguir.
ls -ld "$PASTA" 2>/dev/null || true
docker ps -a
ss -lnt 2>/dev/null || netstat -lnt
```

Depois de confirmar que o destino é novo, executar na mesma sessão:

```sh
mkdir -m 700 "$PASTA"
printf '%s\n' "$IMAGEM" > "$PASTA/imagem"
sed "s/8088:80/$PORTA:80/" compose.vm.yaml > "$PASTA/compose.vm.yaml"
sed -e "s/-p dosi08 /-p $INSTANCIA /g" \
    -e "s/project=dosi08 /project=$INSTANCIA /g" \
    -e "s/:8088\//:$PORTA\//g" \
    vm/atualizar.sh > "$PASTA/atualizar.sh"
chmod 700 "$PASTA/atualizar.sh"
chmod 600 "$PASTA/imagem"
sh -n "$PASTA/atualizar.sh"
grep -nE 'docker compose|project=|curl ' "$PASTA/atualizar.sh"
cat "$PASTA/compose.vm.yaml"
```

Confirmar que o nome de projeto e a porta aparecem corretamente nas linhas de Compose, na procura do contentor e nos dois pedidos HTTP. Esta adaptação baseia-se nos scripts consultados; se estes mudarem, rever as substituições. O argumento `DOSI08_DIR` indica a pasta ao atualizador. Para intervalo cron regular usar, por exemplo, 1, 2, 5, 10, 15 ou 30 minutos.

```sh
docker pull "$IMAGEM:main"
DOSI08_DIR="$PASTA" sh "$PASTA/atualizar.sh" >> "$LOG" 2>&1
curl -fsS "http://127.0.0.1:$PORTA/versao.json"
```

Se a primeira publicação funcionar, agendar:

```sh
(crontab -l 2>/dev/null || true) > /tmp/dosi-cron-docente
# Confirmar que não existe já uma entrada para esta instância.
grep -F "$PASTA/atualizar.sh" /tmp/dosi-cron-docente || true
printf '*/%s * * * * DOSI08_DIR=%s /bin/sh %s/atualizar.sh >> %s 2>&1\n' \
  "$INTERVALO" "$PASTA" "$PASTA" "$LOG" >> /tmp/dosi-cron-docente
crontab /tmp/dosi-cron-docente
rm /tmp/dosi-cron-docente
rc-update add crond default
rc-service crond start
crontab -l
rc-service crond status
```

Executar a configuração do cron apenas uma vez, ou retirar primeiro a entrada antiga. A primeira publicação manual é permitida na preparação. Nas seguintes, aguardar a execução automática.

### 9.2. Verificar atualização e recuperação

```sh
tail -f /var/log/dosi-docente.log
# Ctrl+C para terminar a observação
curl -fsS http://127.0.0.1:8090/versao.json
curl -fsS http://127.0.0.1:8090/
git ls-remote origin refs/heads/main
```

Comparar o SHA servido com o SHA da última publicação aprovada no resumo do workflow. Se houver uma nova integração ainda não entregue, podem ser temporariamente diferentes. Depois de uma publicação com sucesso, comprovar a atualização sem chamar o script manualmente. Numa experiência controlada de falha, procurar `FALHA NO DEPLOY` e o resultado da recuperação; confirmar pelo HTTP que o SHA anterior voltou a ser servido.

### 9.3. Fixar uma versão e parar/remover uma instância

Para suspender atualizações, editar o crontab com `crontab -e` e comentar apenas a linha do destino pretendido. Confirmar com `crontab -l`. Aguardar o fim de qualquer execução já iniciada; os comandos seguintes adquirem o mesmo bloqueio do atualizador. Não parar o cron global, pois pode servir outros projetos.

Exemplo para o destino alternativo, com os valores acima (para o padrão usar `/opt/dosi08`, `dosi08` e 8088). Substituir o digest pelo digest de uma versão funcional previamente confirmada:

```sh
PASTA=/opt/dosi-docente
INSTANCIA=dosi-docente
IMAGEM=ghcr.io/franciscomicaelo/dosi08-portal
REF='ghcr.io/franciscomicaelo/dosi08-portal@sha256:SUBSTITUIR_PELO_DIGEST'
# Substituir o digest antes de executar.
docker pull "$REF"
ID=$(docker image inspect --format '{{.Id}}' "$REF")
(
  flock 9
  IMAGEM_PORTAL="$ID" docker compose -p "$INSTANCIA" -f "$PASTA/compose.vm.yaml" up -d --wait --wait-timeout 60
) 9>"$PASTA/.atualizar.lock"
curl -fsS http://127.0.0.1:8090/versao.json
```

Confirmar o SHA da versão fixada e manter a entrada cron suspensa enquanto se pretender conservar essa versão. Para retomar atualizações, descomentar apenas essa entrada. Para parar ou remover o serviço, suspender primeiro o cron como indicado, obter o ID do contentor (se existente), e usar a mesma configuração Compose:

```sh
(
  flock 9
  C=$(docker ps -aq --filter "label=com.docker.compose.project=$INSTANCIA" --filter label=com.docker.compose.service=portal)
  if [ -n "$C" ]; then
    ID=$(docker inspect --format '{{.Image}}' "$C")
  else
    ID="$IMAGEM:main"
  fi
  # Para parar sem remover, substituir down por stop.
  IMAGEM_PORTAL="$ID" docker compose -p "$INSTANCIA" -f "$PASTA/compose.vm.yaml" down
) 9>"$PASTA/.atualizar.lock"
```

Para remoção definitiva, retirar a entrada do crontab e arquivar os ficheiros e logs da instância após confirmar que já não está a executar. Não apagar imagens partilhadas nem outros projetos Docker. Para voltar a publicar, restaurar a entrada cron; se a instância tiver sido removida, executar a preparação novamente conforme necessário.

### 9.4. Validação numa VM limpa (registo obrigatório antes da entrega)

| Verificação | Evidência real |
|---|---|
| VM inicialmente limpa / arquitetura | [preencher] |
| Docker e Compose instalados | [preencher] |
| Parâmetros de destino usados | [preencher] |
| Primeira publicação e resposta HTTP | [preencher] |
| Cron e atualização automática | [preencher] |
| Fixação, recuperação e paragem | [preencher] |

## 10. Contributos e colaboração

| Aluno | Contributos principais | Evidências |
|---|---|---|
| Francisco | Base da Ficha 08, repositório, pesquisa, infraestrutura, correção de identificação de imagens e ensaio CI | [PR #1](https://github.com/FranciscoMicaelo/dosi08-portal/pull/1), [#4](https://github.com/FranciscoMicaelo/dosi08-portal/pull/4), [#5](https://github.com/FranciscoMicaelo/dosi08-portal/pull/5), [#6](https://github.com/FranciscoMicaelo/dosi08-portal/pull/6) |
| Miguel | Formulário, validação, testes, revisão das contribuições e experiência B | [PR #2](https://github.com/FranciscoMicaelo/dosi08-portal/pull/2), [#3](https://github.com/FranciscoMicaelo/dosi08-portal/pull/3), [#7](https://github.com/FranciscoMicaelo/dosi08-portal/pull/7) |
| Diego | Filtro por estado, estatísticas, testes, VM ARM64 e experiência C | [PR #3](https://github.com/FranciscoMicaelo/dosi08-portal/pull/3), [#8](https://github.com/FranciscoMicaelo/dosi08-portal/pull/8), [#9](https://github.com/FranciscoMicaelo/dosi08-portal/pull/9) |

### Desenvolvimento e contributos técnicos

**Francisco (VM01):** preparação da base do projeto e do repositório, pesquisa por título e categoria, infraestrutura CI/CD e correção do deploy. A pesquisa utiliza `trim()`, `toLocaleLowerCase('pt-PT')`, `filter()` e `includes()`. Na correção do atualizador, a utilização de `RepoDigests` foi substituída pela identificação das imagens locais, evitando o erro de acesso a uma lista vazia. Participou ainda no ensaio de falha na CI e na revisão das alterações dos colegas.

**Miguel (VM02):** desenvolvimento do formulário, da função `adicionarProjeto` e dos testes associados. A função valida o título, a categoria e o estado antes de acrescentar o objeto à lista. O evento `submit` chama a função, `preventDefault()` impede o recarregamento do formulário e `try...catch` permite apresentar erros de validação. Participou na revisão da PR #3, na integração da correção de infraestrutura e na alteração da experiência B.

**Diego (VM03):** desenvolvimento de `filtrarPorEstado` e `obterEstatisticas`, dos controlos na interface e dos testes associados. O filtro por estado combina-se com a pesquisa; as estatísticas são calculadas sobre o catálogo completo. Na configuração da VM ARM64, foram diagnosticados problemas de DHCP e acesso ao GHCR. Participou no ensaio com a VM desligada e nas alterações de falha de saúde e correção ARM64 da experiência C.

Todos os elementos participam na configuração do próprio destino, na colaboração, nos testes e na demonstração. Confirmar a aprovação formal de pelo menos uma PR por aluno, não apenas comentários ou integração, e anexar as evidências de checkout e testes locais durante as revisões.

## 11. Experiências e evidências

**A — Falha na CI.** Alteração de `contarProjetos` para devolver `lista.length + 1`; a sintaxe permanece válida mas o teste falha. A versão anterior deve permanecer em serviço. A correção repõe `lista.length`. No ensaio inicial, a [PR #1](https://github.com/FranciscoMicaelo/dosi08-portal/pull/1) contém erro e correção na mesma proposta. No ensaio do projeto, foram criadas as [PR #5](https://github.com/FranciscoMicaelo/dosi08-portal/pull/5) e [PR #6](https://github.com/FranciscoMicaelo/dosi08-portal/pull/6) separadamente. Esta opção diverge do procedimento pedido na alínea a); confirmar aceitação ou repetir o ensaio na mesma PR com aprovação e evidências das três VMs.

**B — VM desligada.** Na [PR #7](https://github.com/FranciscoMicaelo/dosi08-portal/pull/7), foi preparada uma alteração à apresentação. O Diego desliga a VM03 enquanto as outras recebem a nova imagem. Ao arrancar, a VM03 deverá recuperar a mesma versão através do cron, sem execução manual.

**C — Falha de saúde.** A [PR #8](https://github.com/FranciscoMicaelo/dosi08-portal/pull/8) introduz uma falha intencional de saúde ARM64; a [PR #9](https://github.com/FranciscoMicaelo/dosi08-portal/pull/9) corrige-a. A VM03 deverá registar a falha e recuperar a imagem anterior, enquanto as outras arquiteturas podem atualizar normalmente. Após a correção, comprovar o mesmo SHA em todos os destinos.

| Experiência | SHA inicial | SHA novo | Logs/HTTP/Actions e capturas |
|---|---|---|---|
| A | 5d59b9f | eac9500 | [#5](https://github.com/FranciscoMicaelo/dosi08-portal/pull/5), [#6](https://github.com/FranciscoMicaelo/dosi08-portal/pull/6) | 
| B | eac9500 | 6d25baa| [#7](https://github.com/FranciscoMicaelo/dosi08-portal/pull/7) |
| C — falha e rollback | 6d25baa | 92c912e | [#8](https://github.com/FranciscoMicaelo/dosi08-portal/pull/8)|
| C — correção | 92c912e | 39ee065 | [#9](https://github.com/FranciscoMicaelo/dosi08-portal/pull/9) |

Os links das PRs identificam as alterações, não comprovam por si só o resultado nas VMs. Acrescentar saídas e datas reais em `registo.md` ou numa pasta de evidências.

## 12. Identificação dos destinos e versão final

| VM | Aluno | Computador/arquitetura | IP e URL | SHA VS Code | SHA HTTP |
|---|---|---|---|---|---|
| VM01 | Francisco | 	AMD64 | IP da VM01:8088 | 	Resultado do Git | Resultado do curl |
| VM02 | Miguel | 	AMD64| IP da VM02:8088 | 	Resultado do Git | Resultado do curl |
| VM03 | Diego | Mac ARM64 (confirmar `uname -m`) | IP da VM03:8088 | 	Resultado do Git | Resultado do curl |

No VS Code: `git rev-parse HEAD`. Na VM: `curl -fsS http://127.0.0.1:8088/versao.json`. Guardar também o IP, a página aberta no browser, os logs e a execução aprovada do GitHub Actions. A observabilidade ELK não foi incluída no âmbito do grupo.

## 13. Entrega

Após conclusão de todas as verificações e integração da documentação no `main`, confirmar o deploy nas três VMs e criar a tag Git no commit entregue (uma vez, por um elemento):

```bash
git switch main
git pull --ff-only origin main
git status
git rev-parse HEAD
git tag -a entrega-v1.0 -m "Entrega final DOSI"
git push origin entrega-v1.0
git archive --format=zip --output=entrega-v1.0.zip entrega-v1.0
```

Antes de criar o ZIP, assegurar que não existem credenciais, dependências instaladas, discos de VM ou outros ficheiros indevidos versionados. Confirmar que a documentação e as evidências necessárias estão incluídas ou devidamente ligadas. A tag Git não cria por si só uma tag Docker; recolher a referência `ghcr.io/franciscomicaelo/dosi08-portal@sha256:...` do workflow associado ao commit entregue.

## 14. Referências

- Ficha de Trabalho 08 — Integração e deploy contínuos (base reutilizada).
- Enunciado Projeto – Avaliação DOSI 2026/2027, secções 3 a 7.
- [Repositório partilhado](https://github.com/FranciscoMicaelo/dosi08-portal) e [GitHub Actions](https://github.com/FranciscoMicaelo/dosi08-portal/actions).
- [Docker Compose](https://docs.docker.com/compose/), [Docker no Alpine](https://wiki.alpinelinux.org/wiki/Docker) e [GHCR](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry).
