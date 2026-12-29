---
sessionId: session-261228-051425-376y
---

# Requisitos

### Objetivo
Substituir o armazenamento volátil de usuários por persistência PostgreSQL usando JPA, mantendo os fluxos existentes de cadastro, autenticação e perfil.

### Escopo
- Incluir as dependências JPA e driver PostgreSQL na API e configuração de conexão ajustável por ambiente.
- Criar `compose.yaml` na raiz para executar PostgreSQL com volume nomeado, preservando dados entre reinicializações do container.
- Persistir usuários e permitir buscas por ID e email, mantendo email duplicado como conflito mesmo quando a caixa difere.
- Não alterar contratos HTTP, não introduzir migração de dados em memória (que desaparecem quando o processo termina) nem adicionar frontend, autenticação ou outros recursos de banco.

# Desenho técnico

### Implementação atual
`InMemoryUserRepository` guarda usuários em `ConcurrentHashMap`, indexado por email normalizado. `UserService` e `AuthService` dependem diretamente desse tipo, enquanto `User` é um `record` com ID UUID textual, email e hash de senha. `UserController` e `UserResponse` mantêm os contratos HTTP; `ApiExceptionHandler` já traduz `EmailAlreadyExistsException` para HTTP 409. Os testes de cadastro e perfil usam `@SpringBootTest` e atualmente injetam o repositório em memória.

### Decisões
- Seguir a opção escolhida: transformar `User` em entidade JPA e usar diretamente um `UserRepository` Spring Data, evitando uma camada adaptadora sem necessidade neste projeto.
- Manter o ID UUID como `String` atribuído no fluxo de cadastro e persistir somente `passwordHash`, nunca a senha original.
- Preservar a apresentação do email e a unicidade sem distinção de caixa por meio de um valor normalizado persistido com restrição única; traduzir violação da restrição para a exceção de email existente, preservando HTTP 409.
- Parametrizar datasource para o PostgreSQL do Compose e deixar o volume nomeado independente do ciclo de vida do container.

### Alterações e arquivos
- `apps/api/pom.xml`: adicionar starter Spring Data JPA e driver JDBC PostgreSQL.
- `apps/api/src/main/resources/application.properties`: configurar datasource e estratégia de criação/atualização do schema por Hibernate usando propriedades externalizáveis.
- `compose.yaml`: definir o serviço PostgreSQL, porta, configuração de banco local e volume nomeado persistente.
- `apps/api/src/main/java/com/codeconnect/api/user/User.java`: substituir o record pela entidade JPA, incluindo campos persistidos e chave normalizada de email.
- `apps/api/src/main/java/com/codeconnect/api/user/InMemoryUserRepository.java`: substituir pelo `UserRepository` Spring Data com consultas necessárias para email e ID.
- `apps/api/src/main/java/com/codeconnect/api/user/UserService.java` e `apps/api/src/main/java/com/codeconnect/api/auth/AuthService.java`: usar o repositório JPA e preservar cadastro, busca de perfil e login.
- Atualizar testes que injetam o repositório em memória em `apps/api/src/test/java/com/codeconnect/api/user/UserRegistrationTests.java`; cobrir integração dos fluxos também com `UserProfileTests.java` e `AuthLoginTests.java` conforme necessário.

### Fluxo
```mermaid
graph LR
  C[UserController] --> S[UserService]
  A[AuthService] --> R[UserRepository Spring Data]
  S --> R
  R --> U[User entidade JPA]
  U --> P[(PostgreSQL)]
  D[Compose com volume] --> P
```

### Riscos e limites
A API e seus testes de integração precisarão alcançar o PostgreSQL para iniciar o contexto Spring; iniciar o serviço pelo Compose será pré-requisito de execução local e dos testes. A configuração de schema é apropriada ao escopo atual, sem introduzir ferramenta de migração não solicitada.

# Validação

### Cenários de validação
- Iniciar PostgreSQL com `docker compose up -d` e executar `pnpm test:api` (ou Maven Wrapper), verificando inicialização do contexto e acesso ao banco.
- Confirmar que cadastro persiste o usuário, mantém o hash BCrypt e não expõe senha nem hash na resposta.
- Confirmar que email repetido com diferença de caixa continua retornando HTTP 409, inclusive com a restrição do banco como garantia final.
- Confirmar login e consulta autenticada de perfil usando usuário persistido, mantendo os contratos HTTP existentes.
- Reiniciar o container sem remover o volume e verificar que os dados continuam disponíveis.

# Delivery Steps

### ✓ Step 1: Configurar PostgreSQL e conexão da API
A API tem dependências JPA/driver e configurações compatíveis com o PostgreSQL executado pelo Compose.
- Adicionar Spring Data JPA e driver PostgreSQL em `apps/api/pom.xml`.
- Configurar propriedades de datasource externalizáveis e comportamento de schema JPA em `apps/api/src/main/resources/application.properties`.
- Criar `compose.yaml` na raiz com serviço PostgreSQL, porta e volume nomeado persistente; usar configuração local de desenvolvimento alinhada ao datasource.

### ✓ Step 2: Persistir usuários via entidade JPA
Cadastro, login e perfil passam a consultar e gravar usuários no PostgreSQL sem alterar os contratos HTTP.
- Converter `apps/api/src/main/java/com/codeconnect/api/user/User.java` em entidade JPA, mantendo UUID textual, nome, email e hash da senha; armazenar chave normalizada de email com unicidade.
- Substituir `InMemoryUserRepository.java` por interface `UserRepository` baseada em Spring Data com consultas de email normalizado e ID.
- Adaptar `UserService` e `AuthService` para o repositório Spring Data e traduzir duplicidade de email para `EmailAlreadyExistsException`, preservando a resposta HTTP 409.

### ✓ Step 3: Validar persistência e fluxos existentes
Os testes da API verificam os principais fluxos contra PostgreSQL e a regra de persistência do volume.
- Atualizar `UserRegistrationTests.java` para injetar o novo repositório e verificar persistência, hash BCrypt e email duplicado sem distinção de caixa.
- Executar testes de perfil e login existentes (`UserProfileTests.java` e `AuthLoginTests.java`) com PostgreSQL ativo pelo Compose, ajustando apenas o necessário para a nova persistência.
- Executar `pnpm test:api` e validar que os dados continuam disponíveis após recriar o container sem remover o volume nomeado.