<a name="readme-top"></a>

<h2 align="center">
    <a href="https://www.onyx.app/?utm_source=onyx_repo&utm_medium=github&utm_campaign=readme"> <img width="50%" src="https://github.com/onyx-dot-app/onyx/blob/logo/OnyxLogoCropped.jpg?raw=true" /></a>
</h2>

<p align="center">Plataforma de IA de Código Aberto</p>

<p align="center">
    <a href="https://discord.gg/TDJ59cGV2X" target="_blank">
        <img src="https://img.shields.io/badge/discord-join-blue.svg?logo=discord&logoColor=white" alt="Discord" />
    </a>
    <a href="https://docs.onyx.app/?utm_source=onyx_repo&utm_medium=github&utm_campaign=readme" target="_blank">
        <img src="https://img.shields.io/badge/docs-view-blue" alt="Documentação" />
    </a>
    <a href="https://www.onyx.app/?utm_source=onyx_repo&utm_medium=github&utm_campaign=readme" target="_blank">
        <img src="https://img.shields.io/website?url=https://www.onyx.app&up_message=visit&up_color=blue" alt="Documentação" />
    </a>
    <a href="https://github.com/onyx-dot-app/onyx/blob/main/LICENSE" target="_blank">
        <img src="https://img.shields.io/static/v1?label=license&message=MIT&color=blue" alt="Licença" />
    </a>
</p>

<p align="center">
  <a href="https://trendshift.io/repositories/12516" target="_blank">
    <img src="https://trendshift.io/api/badge/repositories/12516" alt="onyx-dot-app/onyx | Trendshift" style="width: 250px; height: 55px;" />
  </a>
</p>


**[Onyx](https://www.onyx.app/?utm_source=onyx_repo&utm_medium=github&utm_campaign=readme)** é uma interface de usuário de chat rica em recursos e auto-hospedável que funciona com qualquer LLM. É fácil de implantar e pode ser executado em um ambiente totalmente isolado.

Onyx vem carregado com recursos avançados como Agentes, Pesquisa na Web, RAG, MCP, Pesquisa Profunda, Conectores para mais de 40 fontes de conhecimento e muito mais.

> [!TIP]
> Execute o Onyx com um comando (ou veja a seção de implantação abaixo):
> ```
> curl -fsSL https://raw.githubusercontent.com/onyx-dot-app/onyx/main/deployment/docker_compose/install.sh > install.sh && chmod +x install.sh && ./install.sh
> ```

****

![Onyx Chat Silent Demo](https://github.com/onyx-dot-app/onyx/releases/download/v0.21.1/OnyxChatSilentDemo.gif)



## ⭐ Recursos
- **🤖 Agentes Personalizados:** Crie Agentes de IA com instruções, conhecimento e ações exclusivos.
- **🌍 Pesquisa na Web:** Navegue na web com Google PSE, Exa e Serper, bem como um scraper interno ou Firecrawl.
- **🔍 RAG:** O melhor em pesquisa híbrida + gráfico de conhecimento para arquivos carregados e documentos ingeridos de conectores.
- **🔄 Conectores:** Extraia conhecimento, metadados e informações de acesso de mais de 40 aplicativos.
- **🔬 Pesquisa Profunda:** Obtenha respostas detalhadas com uma pesquisa multi-etapas agentic.
- **▶️ Ações & MCP:** Dê aos Agentes de IA a capacidade de interagir com sistemas externos.
- **💻 Interpretador de Código:** Execute código para analisar dados, renderizar gráficos e criar arquivos.
- **🎨 Geração de Imagem:** Gere imagens com base em prompts do usuário.
- **👥 Colaboração:** Compartilhamento de chat, coleta de feedback, gerenciamento de usuários, análise de uso e muito mais.

Onyx funciona com todos os LLMs (como OpenAI, Anthropic, Gemini, etc.) e LLMs auto-hospedados (como Ollama, vLLM, etc.)

Para saber mais sobre os recursos, confira nossa [documentação](https://docs.onyx.app/welcome?utm_source=onyx_repo&utm_medium=github&utm_campaign=readme)!



## 🚀 Implantação
Onyx suporta implantações em Docker, Kubernetes, Terraform, juntamente com guias para os principais provedores de nuvem.

Veja os guias abaixo:
- [Docker](https://docs.onyx.app/deployment/local/docker?utm_source=onyx_repo&utm_medium=github&utm_campaign=readme) ou [Início Rápido](https://docs.onyx.app/deployment/getting_started/quickstart?utm_source=onyx_repo&utm_medium=github&utm_campaign=readme) (melhor para a maioria dos usuários)
- [Kubernetes](https://docs.onyx.app/deployment/local/kubernetes?utm_source=onyx_repo&utm_medium=github&utm_campaign=readme) (melhor para grandes equipes)
- [Terraform](https://docs.onyx.app/deployment/local/terraform?utm_source=onyx_repo&utm_medium=github&utm_campaign=readme) (melhor para equipes que já usam Terraform)
- Guias específicos da nuvem (melhor se estiver usando especificamente [AWS EKS](https://docs.onyx.app/deployment/cloud/aws/eks?utm_source=onyx_repo&utm_medium=github&utm_campaign=readme), [Azure VMs](https://docs.onyx.app/deployment/cloud/azure?utm_source=onyx_repo&utm_medium=github&utm_campaign=readme), etc.)

> [!TIP]
> **Para experimentar o Onyx gratuitamente sem implantar, confira o [Onyx Cloud](https://cloud.onyx.app/signup?utm_source=onyx_repo&utm_medium=github&utm_campaign=readme)**.



## 🔍 Outros Benefícios Notáveis
Onyx é construído para equipes de todos os tamanhos, desde usuários individuais até as maiores empresas globais.

- **Pesquisa Empresarial**: muito mais do que simples RAG, o Onyx possui indexação e recuperação personalizadas que permanecem eficientes e precisas para escalas de até dezenas de milhões de documentos.
- **Segurança**: SSO (OIDC/SAML/OAuth2), RBAC, criptografia de credenciais, etc.
- **Interface de Usuário de Gerenciamento**: diferentes funções de usuário, como básico, curador e administrador.
- **Permissão de Documento**: espelha o acesso do usuário de aplicativos externos para casos de uso de RAG.



## 🚧 Roadmap
Para ver projetos em andamento e futuros, confira nosso [roadmap](https://github.com/orgs/onyx-dot-app/projects/2)!



## 📚 Licenciamento
Existem duas edições do Onyx:

- Onyx Community Edition (CE) está disponível gratuitamente sob a licença MIT.
- Onyx Enterprise Edition (EE) inclui recursos extras que são principalmente úteis para organizações maiores.
Para detalhes dos recursos, confira [nosso site](https://www.onyx.app/pricing?utm_source=onyx_repo&utm_medium=github&utm_campaign=readme).



## 👪 Comunidade
Junte-se à nossa comunidade de código aberto no **[Discord](https://discord.gg/TDJ59cGV2X)**!



## 💡 Contribuindo
Quer contribuir? Consulte o [Guia de Contribuição](CONTRIBUTING.md) para obter mais detalhes.
