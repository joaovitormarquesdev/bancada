<p align="center">
  <img src="docs/banner.png" alt="Bancada: TI na prática no dia a dia" width="100%">
</p>

<p align="center">
  <a href="https://bancadati.vercel.app">
    <img alt="Abrir o site" src="https://img.shields.io/badge/acessar%20a%20bancada-5753c9?style=for-the-badge">
  </a>
</p>

<p align="center">
  <img src="docs/inicio.webp" alt="Tela inicial da Bancada: mesa em 3D com mini rack, ThinkPad com Linux Mint, monitor com comandos, crimpador e multímetro" width="95%">
</p>

## O que é

A Bancada é um site gratuito de introdução à TI prática. É para quem está começando no suporte, na manutenção ou em redes e precisa entender o que está fazendo, e não só decorar o passo a passo.

Cada assunto tem a teoria escrita de forma direta e alguma coisa para mexer: uma cena em 3D, um simulador ou um caso real para resolver. Dá para girar um rack, crimpar um cabo, mudar a ordem de boot na BIOS e dar permissão numa pasta do Active Directory sem quebrar nada de verdade.

Não precisa de conta. O progresso fica salvo no próprio navegador.

## Trilhas

São 15 trilhas com mais de 130 aulas. Cada trilha fica numa página própria, então dá para ir direto no que interessa.

| Trilha | O que tem |
| --- | --- |
| Hardware, manutenção e diagnóstico | Montagem de PC, BIOS/UEFI, backup, formatação, impressoras, defeitos em PCs de mesa e notebooks |
| Redes: fundamentos, protocolos e cabeamento | Modelo OSI, IP, DHCP, DNS, NAT, switch, roteador, firewall, VPN, VLAN, crimpagem e fibra |
| Ambiente de empresa | Chamados no GLPI, SLA, inventário, acesso remoto e a rotina da equipe de TI |
| Infraestrutura corporativa | Rack, nobreak, VLANs no terminal do switch, Wi-Fi, e-mail corporativo e monitoramento |
| Active Directory e Windows Server | Domínio, OUs, grupos, GPOs e permissões SMB e NTFS |
| Servidores Linux e homelab | Virtualização, SSH, firewall, discos, serviços e acesso externo seguro |
| Terminal e Linux | Prompt, PowerShell, bash, pipes, permissões, `--help`, serviços e logs |
| Segurança no dia a dia | Phishing, senhas e 2FA, ransomware, EDR, BitLocker e OWASP básico |
| Git e GitHub na prática | Commit, branch, merge, conflitos, Pull Request e README |
| Web, HTTP e APIs | Métodos e códigos HTTP, REST, JSON, autenticação e DevTools |
| Bancos de dados e SQL | Modelagem, consultas, JOIN, transações, índices e backup |
| Análise de sistemas, UML e projetos | Requisitos, diagramas UML, Scrum e Kanban |
| Programação orientada a objetos | Classes, encapsulamento, herança, composição, interfaces e SOLID |
| Docker na prática | Contêineres, volumes, Dockerfile, Compose e produção |
| Eletrônica para o diagnóstico (opcional) | Tensão, corrente, Lei de Ohm, LED e multímetro |

## Cenas em 3D

As cenas rodam no navegador com three.js. Você gira com o mouse ou o dedo e toca nas peças para ver o nome e a função de cada uma.

<table>
  <tr>
    <td width="50%"><img src="docs/andar-3d.webp" alt="Andar de empresa em 3D com setores separados por VLAN"><br><b>Andar de empresa.</b> Sala técnica, setores em VLANs diferentes e o caminho dos cabos até o rack.</td>
    <td width="50%"><img src="docs/rack-3d.webp" alt="Rack de 19 polegadas montável em 3D"><br><b>Rack montável.</b> Você encaixa patch panel, switch, servidor e nobreak e o site avisa se a ordem faz sentido.</td>
  </tr>
  <tr>
    <td><img src="docs/crimpagem-3d.webp" alt="Crimpagem em 3D com testador de cabo nas duas pontas"><br><b>Crimpagem.</b> Do corte ao testador, com o alicate de passagem e o padrão T568A. No fim você monta o seu cabo.</td>
    <td><img src="docs/access-point-3d.webp" alt="Sala com access point mostrando a cobertura de 2,4 GHz e 5 GHz"><br><b>Access point.</b> Mostra até onde vai o sinal de 2,4 GHz e de 5 GHz numa sala com divisória.</td>
  </tr>
  <tr>
    <td><img src="docs/notebook-3d.webp" alt="Notebook em 3D no diagnóstico guiado"><br><b>Notebook.</b> Cada pergunta do diagnóstico mostra no notebook o teste que você precisa fazer.</td>
    <td>Também tem o escritório em corte com o cabo saindo do rack até a mesa, o multímetro medindo um circuito e resistores em série e paralelo. Todas as cenas estão juntas na <a href="https://bancadati.vercel.app/#3d">vitrine 3D</a>.</td>
  </tr>
</table>

## Simuladores

Telas que se comportam como as de verdade, cada uma com missões práticas.

<table>
  <tr>
    <td width="50%"><img src="docs/bios.webp" alt="Simulador de BIOS no estilo AMI"><br><b>BIOS e UEFI.</b> Navega pelo teclado, muda o boot de Legacy para UEFI, liga a virtualização e salva com F10.</td>
    <td width="50%"><img src="docs/active-directory.webp" alt="Simulador de Active Directory com painel de permissões"><br><b>Active Directory.</b> Usuários, OUs e grupos, com um painel que mostra o acesso real à pasta somando SMB e NTFS.</td>
  </tr>
  <tr>
    <td><img src="docs/vlan.webp" alt="Simulador de VLANs num switch gerenciável"><br><b>VLANs no switch.</b> Configura porta access ou trunk e testa quem consegue falar com quem.</td>
    <td><img src="docs/controladora.webp" alt="Controladora de access points"><br><b>Controladora Wi-Fi.</b> Um painel para vários APs, com alertas de canal repetido e potência alta demais.</td>
  </tr>
  <tr>
    <td><img src="docs/nat.webp" alt="Simulador de redirecionamento de portas no roteador"><br><b>Portas e NAT.</b> Libera as câmeras para o celular, fecha uma porta perigosa e descobre o problema do CGNAT.</td>
    <td><img src="docs/terminal.webp" alt="Laboratório com Prompt do Windows e bash lado a lado"><br><b>Laboratório de terminal.</b> Prompt do Windows e bash lado a lado, com <code>ipconfig</code>, <code>ping</code>, <code>ip a</code>, <code>ls</code> e outros.</td>
  </tr>
</table>

## Prática com chamados

<p align="center">
  <img src="docs/chamados.webp" alt="Central de chamados no estilo GLPI com 10 casos reais" width="90%">
</p>

Uma central no estilo GLPI com 10 chamados tirados do dia a dia: PC sem internet com o Wi-Fi do celular funcionando, impressora que some toda segunda, "acesso negado" ao salvar na pasta de rede, e-mail caindo no spam. Você investiga, responde e o site mostra se o diagnóstico bateu e qual aula explica o caso.

## Outras partes do site

- Glossário com 145 termos. Os termos também aparecem sublinhados dentro das aulas e mostram um resumo quando você passa o mouse.
- Cola rápida com os comandos e atalhos mais usados no suporte.
- Página de peças com o que cada componente faz e onde ele aparece nas aulas.
- Busca com `Ctrl + K` em aulas, comandos, peças e termos.
- Quizzes curtos no fim das aulas e um botão para marcar a aula como concluída.

O site usa o Vercel Web Analytics, que conta visitas sem cookies e sem identificar ninguém.

## Quer ajudar?

O projeto é aberto. Dá para abrir uma [issue](https://github.com/joaovitormarquesdev/bancada/issues) avisando de um erro, sugerir um assunto, melhorar uma explicação ou mandar um pull request. A página [Apoie](https://bancadati.vercel.app/#apoie) no site tem ideias do que mais ajuda agora.

Quem colabora aparece aqui como colaborador do repositório.

<a href="https://github.com/joaovitormarquesdev/bancada/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=joaovitormarquesdev/bancada" alt="Colaboradores do projeto" />
</a>

## Créditos

Projeto criado e mantido por [João Vitor Marques](https://github.com/joaovitormarquesdev).

Os vídeos indicados em algumas aulas são de outros criadores. Eles tocam pelo player do YouTube e o crédito aparece junto do vídeo.
