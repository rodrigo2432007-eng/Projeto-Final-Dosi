PROJETO FINAL DOSI

1. Elementos do grupo
- João
- Rodrigo (Ponte de Sor)
- Xavier (dos Acentos)

2. Objetivo do projeto
Este projeto foi desenvolvido no âmbito da unidade curricular de DOSI, tendo como base o projeto inicial da Ficha de Trabalho 08.
O objetivo consiste no desenvolvimento de uma aplicação web de gestão de projetos, utilizando Git, GitHub, Docker e mecanismos de integração e entrega contínuas (CI/CD).

3. Tecnologias utilizadas
- HTML, CSS e JavaScript
- Node.js
- Git e GitHub
- GitHub Actions
- GitHub Container Registry (GHCR)
- Docker e Docker Compose
- VirtualBox
- Alpine Linux

4. Funcionalidades
- Pesquisa de projetos por título e categoria.
- Contagem dos projetos apresentados.
- Filtragem de projetos por estado.
- Adição de projetos com validação dos dados.

5. Clonagem do repositório

git clone https://github.com/rodrigo2432007-eng/Projeto-Final-Dosi.git
cd Projeto-Final-Dosi

6. Execução local

npm run dev

A aplicação fica disponível em http://127.0.0.1:8080

7. Testes e validação

npm run check
npm test
npm run build

8. Colaboração
O trabalho foi realizado num repositório partilhado, utilizando branches, commits, pull requests e revisão de código entre os elementos do grupo.
O ramo main encontra-se protegido, sendo necessária a aprovação de outro elemento e a validação dos testes automáticos.

9. CI/CD
A pipeline do GitHub Actions realiza automaticamente a validação do código, a execução dos testes e a construção e publicação da imagem Docker no GHCR.
As máquinas virtuais verificam periodicamente a existência de novas versões da aplicação.

10. Máquinas virtuais
- VM01: Rodrigo
- VM02: João
- VM03: Xavier

A aplicação é executada através do Docker Compose, utilizando Alpine Linux.

11. Experiências realizadas
- Falha intencional de um teste na pipeline.
- Atualização após uma máquina virtual estar desligada.
- Recuperação da versão anterior da aplicação após uma falha.

12. Observabilidade — ELK
A integração com Elasticsearch, Logstash, Kibana e Filebeat encontra-se em desenvolvimento.

13. Estado do projeto
A aplicação, os testes, a colaboração, a pipeline CI/CD e a configuração das máquinas virtuais encontram-se concluídos.
Falta concluir a implementação da observabilidade com ELK.

14. Referências
- Ficha de Trabalho 08 — CI/CD.
- Ficha de Trabalho 10 — ELK.
- Materiais disponibilizados pelo docente de DOSI.