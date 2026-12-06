# Lunária · Plataforma Holística

![Painel da plataforma com o Painel Geral e a Mesa de Tarot mostrando uma tiragem de três cartas](docs/banner.png)

Estúdio digital **white-label** para numerólogas, tarólogas e terapeutas holísticas. Reúne num só painel a agenda online, a sala de atendimento e as ferramentas usadas nas consultas: Tarot, Numerologia Pitagórica e Mesa Radiônica, além da gestão de consulentes, eventos e feedbacks.

A demonstração usa a marca fictícia **Lunária**, com a terapeuta fictícia **Helena Duarte**. Nomes, contatos, eventos e depoimentos são dados de exemplo.

**Demo:** https://renanfrontend.github.io/lunaria-plataforma-holistica/

## White-label

Toda a identidade da profissional fica em [`src/config/brand.ts`](src/config/brand.ts), um objeto tipado com `as const satisfies PractitionerBrand`: nome, monograma, handle, frase de posicionamento, resumo dos serviços, link de checkout e meio de pagamento principal. Para entregar a plataforma a outra profissional, basta trocar esse objeto; nenhum componente tem texto de marca fixo.

## Stack

| Camada | Tecnologia |
| --- | --- |
| UI | React 18, Tailwind CSS 3, lucide-react |
| Gráficos | Recharts (barras e radar) |
| Linguagem | TypeScript 5 em modo `strict` |
| Build | Vite 5 |
| Deploy | GitHub Pages via GitHub Actions |

## Módulos

| Módulo | O que faz |
| --- | --- |
| **Painel Geral** | Indicadores do dia, atendimentos por modalidade, energia numerológica do mês e próximas consultas. |
| **Agenda Online** | Consultas filtradas por serviço e status (confirmado, aguardando pagamento etc.), com atalho para iniciar o atendimento. |
| **Sala de Consulta** | Interface da chamada com cronômetro, prontuário em tempo real, carta rápida, checklist da mesa e cópia do resumo para o WhatsApp. |
| **Mesa de Tarot** | 22 Arcanos Maiores, três tiragens (1, 3 e 5 cartas), embaralhamento, cartas invertidas e escolha intuitiva das cartas. |
| **Numerologia** | Mapa pitagórico com Caminho de Vida, Expressão, Motivação, Impressão, Ano e Mês Pessoal, lições cármicas e radar da frequência das letras do nome. |
| **Mesa Radiônica** | Protocolo guiado com aferição inicial e final, oito ferramentas de ativação e registro na ficha do consulente. |
| **Consulentes & Hub** | Fichas dos consulentes, eventos presenciais e online e feedbacks. |

## Rodar localmente

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # checagem de tipos (tsc) + build de produção
npm run preview
```

## Deploy

Cada push na `main` publica no GitHub Pages (branch `gh-pages`) pelo workflow `.github/workflows/deploy.yml`, que gera o build com `BASE_PATH=/<nome-do-repositório>/`, lido de `github.event.repository.name`. Assim o deploy continua certo mesmo se o repositório for renomeado.

Para outro host, como a Vercel, basta importar o repositório: sem `BASE_PATH`, o build usa a raiz `/`.

## Limitações conhecidas

Este é um protótipo navegável só de front-end:

- Consulentes, agenda, eventos e prontuários são **dados de demonstração em memória**. As alterações se perdem ao recarregar.
- A Sala de Consulta simula a chamada. Ainda não há vídeo real (WebRTC ou serviço de videoconferência).
- Não há autenticação: o painel é a visão da terapeuta.

## Próximos passos

- [ ] Back-end com autenticação e banco de dados (Supabase), com regras de acesso por consulente para os prontuários, que são dados sensíveis pela LGPD.
- [ ] Videochamada real na Sala de Consulta.
- [ ] Tema visual (cores e tipografia) também no `brand.ts`, para completar o white-label.
- [ ] Agendamento público com pagamento integrado e confirmação pelo WhatsApp.
- [ ] Separar `App.tsx` (3,2 mil linhas) em módulos por feature, com regras de cálculo em uma camada de domínio testada. Carregar cada módulo sob demanda (`React.lazy`) para reduzir o bundle inicial, hoje em cerca de 660 kB.

## Autoria

Desenvolvido por [Renan Augusto](https://renanaugusto.com.br) · [GitHub](https://github.com/renanfrontend)
