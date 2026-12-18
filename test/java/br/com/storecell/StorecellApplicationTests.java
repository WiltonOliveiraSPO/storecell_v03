/*
 * Descrição: Verifica o carregamento da aplicação e o fluxo HTTP CRUD das seis entidades.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;

import java.math.BigDecimal;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import br.com.storecell.dto.ClienteDtos;
import br.com.storecell.dto.ItemVendaDtos;
import br.com.storecell.dto.OrdemReparoDtos;
import br.com.storecell.dto.ProdutoDtos;
import br.com.storecell.dto.ServicoDtos;
import br.com.storecell.dto.VendaDtos;
import br.com.storecell.entity.StatusOrdemReparo;

@SpringBootTest
class StorecellApplicationTests {

	@Autowired
	private WebApplicationContext context;

	@Autowired
	private ObjectMapper objectMapper;

	private MockMvc mockMvc;

	@BeforeEach
	void setUp() {
	    mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
	}

	@Test
	void contextLoads() {
	}

	@Test
	void servesAngularApplicationAtRootAndClientRoutes() throws Exception {
	    mockMvc.perform(get("/"))
	            .andExpect(status().isOk())
	            .andExpect(forwardedUrl("/index.html"));

	    mockMvc.perform(get("/produtos"))
	            .andExpect(status().isOk())
	            .andExpect(forwardedUrl("/index.html"));

	    mockMvc.perform(get("/index.html"))
	            .andExpect(status().isOk())
	            .andExpect(content().string(org.hamcrest.Matchers.containsString("<app-root>")));
	}

	@Test
	void crudEndpointsSupportAllStorecellResources() throws Exception {
	    // Cria registros relacionados para validar os contratos HTTP e os mapeamentos entre entidades.
	    JsonNode cliente = create("/api/clientes",
	            new ClienteDtos.Request("Maria Silva", "11999999999", "maria@example.com", "123.456.789-00"));
	    int clienteId = cliente.get("clienteId").asInt();

	    JsonNode produto = create("/api/produtos",
	            new ProdutoDtos.Request("Tela", "Tela de reposição", new BigDecimal("25.00"),
	                    new BigDecimal("80.00"), 5, "BAR-001"));
	    int produtoId = produto.get("produtoId").asInt();

	    JsonNode servico = create("/api/servicos",
	            new ServicoDtos.Request("Troca de tela", "Substituição do display", new BigDecimal("50.00"), null));
	    int servicoId = servico.get("servicoId").asInt();

	    JsonNode venda = create("/api/vendas",
	            new VendaDtos.Request(clienteId, new BigDecimal("80.00"), null, "PIX"));
	    int vendaId = venda.get("vendaId").asInt();

	    JsonNode item = create("/api/itens-venda",
	            new ItemVendaDtos.Request(vendaId, produtoId, 1, new BigDecimal("80.00")));
	    int itemId = item.get("itemVendaId").asInt();

	    JsonNode ordem = create("/api/ordens-reparo",
	            new OrdemReparoDtos.Request(clienteId, servicoId, null, null, "Samsung A50",
	                    "Tela quebrada", null, new BigDecimal("50.00"), null));
	    int ordemId = ordem.get("ordemId").asInt();
	    assertEquals("Aberto", ordem.get("status").asText());

	    mockMvc.perform(get("/api/clientes/{id}", clienteId))
	            .andExpect(status().isOk());
	    mockMvc.perform(get("/api/produtos"))
	            .andExpect(status().isOk());
	    mockMvc.perform(put("/api/clientes/{id}", clienteId)
	                    .contentType(MediaType.APPLICATION_JSON)
	                    .content(objectMapper.writeValueAsBytes(
	                            new ClienteDtos.Request("Maria S.", null, null, null))))
	            .andExpect(status().isOk());

	    mockMvc.perform(delete("/api/itens-venda/{id}", itemId)).andExpect(status().isNoContent());
	    mockMvc.perform(delete("/api/vendas/{id}", vendaId)).andExpect(status().isNoContent());
	    mockMvc.perform(delete("/api/ordens-reparo/{id}", ordemId)).andExpect(status().isNoContent());
	    mockMvc.perform(delete("/api/produtos/{id}", produtoId)).andExpect(status().isNoContent());
	    mockMvc.perform(delete("/api/servicos/{id}", servicoId)).andExpect(status().isNoContent());
	    mockMvc.perform(delete("/api/clientes/{id}", clienteId)).andExpect(status().isNoContent());
	}

	private JsonNode create(String path, Object request) throws Exception {
	    MvcResult result = mockMvc.perform(post(path)
	                    .contentType(MediaType.APPLICATION_JSON)
	                    .content(objectMapper.writeValueAsBytes(request)))
	            .andExpect(status().isCreated())
	            .andReturn();
	    return objectMapper.readTree(result.getResponse().getContentAsByteArray());
	}
}
