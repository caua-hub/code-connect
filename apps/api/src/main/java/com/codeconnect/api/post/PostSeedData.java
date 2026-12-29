package com.codeconnect.api.post;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import com.codeconnect.api.user.User;
import com.codeconnect.api.user.UserRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class PostSeedData implements ApplicationRunner {

	private static final List<SeedAuthor> AUTHORS = List.of(
		new SeedAuthor("00000000-0000-4000-8000-000000000101", "Ana Costa", "ana.demo@codeconnect.local"),
		new SeedAuthor("00000000-0000-4000-8000-000000000102", "Rafael Lima", "rafael.demo@codeconnect.local"),
		new SeedAuthor("00000000-0000-4000-8000-000000000103", "Bia Martins", "bia.demo@codeconnect.local"),
		new SeedAuthor("00000000-0000-4000-8000-000000000104", "Lucas Rocha", "lucas.demo@codeconnect.local"));

	private static final List<SeedPost> POSTS = List.of(
		new SeedPost("00000000-0000-4000-8000-000000000201", "Uma interface leve para o dia a dia",
			"Explorando uma paleta suave e componentes acessíveis para um painel de produtividade.",
			"Este estudo reúne uma interface de produtividade com hierarquia visual simples, componentes reutilizáveis e atenção aos estados de foco. A proposta é deixar as tarefas importantes em evidência sem sobrecarregar a tela.",
			"/Imagens%20Cards/IMG1/IMG1%20-%20Desktop.png", AUTHORS.get(0).id(), Set.of("Front-end", "Acessibilidade", "UI Design")),
		new SeedPost("00000000-0000-4000-8000-000000000202", "Dashboard escuro para acompanhar métricas",
			"Um painel de dados com contraste alto e detalhes em ciano para leitura rápida.",
			"O dashboard foi pensado para quem precisa comparar indicadores sem perder contexto. Os cartões agrupam métricas relacionadas, enquanto a cor ciano destaca variações e alertas importantes.",
			"/Imagens%20Cards/IMG2/IMG2%20-%20Desktop.png", AUTHORS.get(1).id(), Set.of("React", "Dashboard", "Front-end")),
		new SeedPost("00000000-0000-4000-8000-000000000203", "Componentes circulares e estados claros",
			"Uma biblioteca compacta de botões que comunica estados sem depender só da cor.",
			"Este projeto explora botões circulares em diferentes estados de interação. Ícones, rótulos e contraste trabalham juntos para manter os controles compreensíveis em telas de vários tamanhos.",
			"/Imagens%20Cards/IMG3/IMG3%20-%20Desktop.png", AUTHORS.get(2).id(), Set.of("Acessibilidade", "Design System", "CSS")),
		new SeedPost("00000000-0000-4000-8000-000000000204", "Aplicativo mobile para organizar viagens",
			"Duas telas de celular conectadas por uma experiência roxa e consistente.",
			"A experiência mobile organiza planejamento e acompanhamento de viagens em etapas curtas. A navegação mantém as ações principais próximas e preserva uma linguagem visual consistente entre as telas.",
			"/Imagens%20Cards/IMG4/IMG4%20-%20Desktop.png", AUTHORS.get(3).id(), Set.of("Mobile", "React", "UI Design")),
		new SeedPost("00000000-0000-4000-8000-000000000205", "Sliders coloridos para ajustar preferências",
			"Controles visuais que tornam a personalização mais intuitiva e divertida.",
			"Os controles deslizantes mostram o valor atual e usam uma escala visual para orientar o ajuste. O protótipo também considera navegação por teclado e rótulos associados a cada preferência.",
			"/Imagens%20Cards/IMG5/IMG5%20-%20Desktop.png", AUTHORS.get(0).id(), Set.of("Front-end", "Acessibilidade", "CSS")),
		new SeedPost("00000000-0000-4000-8000-000000000206", "Kit de interface para acelerar protótipos",
			"Uma coleção de elementos neutros com variações para diferentes contextos.",
			"O kit reúne componentes básicos para prototipagem rápida: campos, botões, seletores e cartões. Cada elemento tem variações documentadas para facilitar a implementação em produtos reais.",
			"/Imagens%20Cards/IMG6/IMG6%20-%20Desktop.png", AUTHORS.get(2).id(), Set.of("Design System", "Front-end", "React")),
		new SeedPost("00000000-0000-4000-8000-000000000207", "Um projeto que começou com um rascunho",
			"Nem todo estudo precisa de uma capa pronta para compartilhar uma boa ideia.",
			"Esta publicação demonstra como uma ideia pode ser apresentada mesmo antes de existir uma imagem de capa. O feed mantém um espaço visual acolhedor e permite que título, descrição e conteúdo continuem em destaque.",
			null, AUTHORS.get(3).id(), Set.of("Ideias", "Front-end")));

	private final UserRepository userRepository;
	private final PostRepository postRepository;
	private final PasswordEncoder passwordEncoder;

	public PostSeedData(UserRepository userRepository, PostRepository postRepository, PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.postRepository = postRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		Map<String, User> authorsById = new HashMap<>();
		for (SeedAuthor author : AUTHORS) {
			User savedAuthor = userRepository.findById(author.id()).orElseGet(() -> userRepository.save(
				new User(author.id(), author.name(), author.email(), passwordEncoder.encode(UUID.randomUUID().toString()))));
			authorsById.put(author.id(), savedAuthor);
		}

		for (SeedPost post : POSTS) {
			if (postRepository.existsById(post.id())) {
				continue;
			}

			postRepository.save(new Post(post.id(), post.title(), post.summary(), post.content(), post.thumbnailUrl(),
				authorsById.get(post.authorId()), post.tags()));
		}
	}

	private record SeedAuthor(String id, String name, String email) {
	}

	private record SeedPost(String id, String title, String summary, String content, String thumbnailUrl,
		String authorId, Set<String> tags) {
	}
}