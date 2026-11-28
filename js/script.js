const modalCompra = document.querySelector("#modal-compra");
const formularioCompra = document.querySelector("#formulario-compra");
const etapaProduto = document.querySelector("#etapa-produto");
const etapaDados = document.querySelector("#etapa-dados");
const etiquetaEtapa = document.querySelector("#etiqueta-etapa");
const tituloModal = document.querySelector("#titulo-modal-compra");
const nomeComprador = document.querySelector("#nome-comprador");
const cepComprador = document.querySelector("#cep-comprador");
const referenciaComprador = document.querySelector("#referencia-comprador");
const produtoSelecionado = document.querySelector("#produto-selecionado");
const tamanhoProduto = document.querySelector("#tamanho-produto");
const quantidadeProduto = document.querySelector("#quantidade-produto");
const itensCarrinhoElemento = document.querySelector("#itens-carrinho");
const carrinhoVazio = document.querySelector("#carrinho-vazio");
const resumoCarrinho = document.querySelector("#resumo-carrinho");
const totalItensCarrinho = document.querySelector("#total-itens-carrinho");
const contadorCarrinho = document.querySelector("#contador-carrinho");
const linkCarrinho = document.querySelector("#link-carrinho");
const statusCarrinho = document.querySelector("#status-carrinho");
const siteHeader = document.querySelector(".site-header");
const menuToggle = document.querySelector("#menu-toggle");
const linksMenu = [...document.querySelectorAll(".link-menu")];
const CHAVE_CARRINHO = "gm-personalizados-carrinho";
const CHAVE_CLIENTE = "gm-personalizados-cliente";
const itensCarrinho = [];

let produtoAtual = "";
let dadosCliente = null;
let modoCheckoutCarrinho = false;

function fecharMenu() {
    siteHeader.classList.remove("menu-aberto");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
}

menuToggle.addEventListener("click", () => {
    const aberto = siteHeader.classList.toggle("menu-aberto");
    menuToggle.setAttribute("aria-expanded", String(aberto));
    menuToggle.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
});

linksMenu.forEach(link => {
    link.addEventListener("click", fecharMenu);
});

document.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
        fecharMenu();
    }
});

document.addEventListener("click", evento => {
    if (!siteHeader.contains(evento.target)) {
        fecharMenu();
    }
});

if ("IntersectionObserver" in window) {
    const observadorSecoes = new IntersectionObserver(entradas => {
        const secaoAtiva = entradas
            .filter(entrada => entrada.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!secaoAtiva) {
            return;
        }

        linksMenu.forEach(link => {
            const ativo = link.getAttribute("href") === `#${secaoAtiva.target.id}`;
            link.classList.toggle("ativo", ativo);

            if (ativo) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }, {
        rootMargin: "-30% 0px -55% 0px",
        threshold: [0, 0.25, 0.5, 0.75, 1]
    });

    linksMenu.forEach(link => {
        const secao = document.querySelector(link.getAttribute("href"));
        if (secao) {
            observadorSecoes.observe(secao);
        }
    });
}

let quadroProgressoAgendado = false;

function atualizarProgressoPagina() {
    if (quadroProgressoAgendado) {
        return;
    }

    quadroProgressoAgendado = true;
    window.requestAnimationFrame(() => {
        const alturaRolavel = document.documentElement.scrollHeight - window.innerHeight;
        const progresso = alturaRolavel > 0 ? window.scrollY / alturaRolavel : 0;
        siteHeader.style.setProperty("--scroll-progress", progresso.toFixed(3));
        quadroProgressoAgendado = false;
    });
}

window.addEventListener("scroll", atualizarProgressoPagina, { passive: true });
window.addEventListener("resize", atualizarProgressoPagina);
atualizarProgressoPagina();

function carregarCarrinho() {
    try {
        const itensSalvos = JSON.parse(localStorage.getItem(CHAVE_CARRINHO) || "[]");
        const clienteSalvo = JSON.parse(localStorage.getItem(CHAVE_CLIENTE) || "null");

        if (Array.isArray(itensSalvos)) {
            itensSalvos.forEach(item => {
                if (
                    typeof item.produto === "string"
                    && typeof item.tamanho === "string"
                    && Number.isInteger(item.quantidade)
                    && item.quantidade > 0
                ) {
                    itensCarrinho.push(item);
                }
            });
        }

        if (
            clienteSalvo
            && typeof clienteSalvo.nome === "string"
            && typeof clienteSalvo.cep === "string"
        ) {
            dadosCliente = clienteSalvo;
        }
    } catch {
        localStorage.removeItem(CHAVE_CARRINHO);
        localStorage.removeItem(CHAVE_CLIENTE);
    }
}

function salvarCarrinho() {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(itensCarrinho));
    localStorage.setItem(CHAVE_CLIENTE, JSON.stringify(dadosCliente));
}

function mostrarEtapaDados() {
    etapaProduto.hidden = true;
    etapaDados.hidden = false;
    etiquetaEtapa.textContent = "DADOS DO PEDIDO";
    tituloModal.textContent = modoCheckoutCarrinho
        ? "Dados para finalizar o pedido"
        : "Como podemos entregar?";
    document.querySelector("#adicionar-carrinho").hidden = modoCheckoutCarrinho;
    document.querySelector("#voltar-compra").hidden = modoCheckoutCarrinho;
    document.querySelector("#enviar-whatsapp").textContent = modoCheckoutCarrinho
        ? "Enviar pedido pelo WhatsApp"
        : "Ir para o WhatsApp";
    nomeComprador.focus();
}

function mostrarEtapaProduto() {
    etapaDados.hidden = true;
    etapaProduto.hidden = false;
    etiquetaEtapa.textContent = "ESCOLHA SUA PEÇA";
    tituloModal.textContent = "Monte seu pedido";
    document.querySelector("#adicionar-carrinho").hidden = false;
    document.querySelector("#voltar-compra").hidden = false;
    document.querySelector("#enviar-whatsapp").innerHTML =
        'Ir para o WhatsApp <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>';
    tamanhoProduto.focus();
}

function validarProduto() {
    if (!tamanhoProduto.reportValidity()) {
        return false;
    }

    return quantidadeProduto.reportValidity();
}

function obterDadosClienteOpcional() {
    const nome = nomeComprador.value.trim();
    const cep = cepComprador.value.replace(/\D/g, "");

    if (nome.length < 2 || cep.length !== 8 || !cepComprador.checkValidity()) {
        return null;
    }

    return {
        nome,
        cep: `${cep.slice(0, 5)}-${cep.slice(5)}`,
        referencia: referenciaComprador.value.trim()
    };
}

function validarDadosCliente() {
    const nome = nomeComprador.value.trim();
    const cep = cepComprador.value.replace(/\D/g, "");

    nomeComprador.setCustomValidity(
        nome.length < 2 ? "Informe seu nome para continuar." : ""
    );

    if (!nomeComprador.checkValidity()) {
        nomeComprador.reportValidity();
        return null;
    }

    cepComprador.setCustomValidity(
        cep.length !== 8 ? "Digite um CEP válido com 8 números." : ""
    );

    if (!cepComprador.checkValidity()) {
        cepComprador.setCustomValidity("Digite um CEP válido com 8 números.");
        cepComprador.reportValidity();
        return null;
    }

    return {
        nome,
        cep: `${cep.slice(0, 5)}-${cep.slice(5)}`,
        referencia: referenciaComprador.value.trim()
    };
}

function obterItemAtual() {
    return {
        produto: produtoAtual,
        tamanho: tamanhoProduto.value,
        quantidade: Number(quantidadeProduto.value)
    };
}

function renderizarCarrinho() {
    itensCarrinhoElemento.replaceChildren();

    const quantidadeTotal = itensCarrinho.reduce(
        (total, item) => total + item.quantidade,
        0
    );

    itensCarrinho.forEach((item, indice) => {
        const linha = document.createElement("article");
        linha.className = "item-carrinho";

        const detalhes = document.createElement("div");
        const nome = document.createElement("h3");
        nome.textContent = item.produto;

        const especificacoes = document.createElement("p");
        especificacoes.textContent =
            `Tamanho: ${item.tamanho} · Quantidade: ${item.quantidade}`;

        const remover = document.createElement("button");
        remover.className = "remover-item";
        remover.type = "button";
        remover.setAttribute("aria-label", `Remover ${item.produto} do carrinho`);
        remover.innerHTML = '<i class="fa-solid fa-trash" aria-hidden="true"></i>';
        remover.addEventListener("click", () => {
            itensCarrinho.splice(indice, 1);
            renderizarCarrinho();
            salvarCarrinho();
            statusCarrinho.textContent = `${item.produto} removido do carrinho.`;
        });

        detalhes.append(nome, especificacoes);
        linha.append(detalhes, remover);
        itensCarrinhoElemento.append(linha);
    });

    carrinhoVazio.hidden = itensCarrinho.length > 0;
    resumoCarrinho.hidden = itensCarrinho.length === 0;
    contadorCarrinho.textContent = quantidadeTotal;
    linkCarrinho.setAttribute(
        "aria-label",
        `Carrinho: ${quantidadeTotal} ${quantidadeTotal === 1 ? "item" : "itens"}`
    );
    totalItensCarrinho.textContent =
        `${quantidadeTotal} ${quantidadeTotal === 1 ? "item" : "itens"}`;
}

function criarMensagemWhatsApp(items, cliente) {
    const linhas = [
        "Olá! Quero fazer este pedido:",
        ...items.map(item =>
            `- ${item.produto} | Tamanho: ${item.tamanho} | Quantidade: ${item.quantidade}`
        ),
        "",
        `Nome: ${cliente.nome}`,
        `CEP: ${cliente.cep}`
    ];

    if (cliente.referencia) {
        linhas.push(`Complemento/referência: ${cliente.referencia}`);
    }

    return `https://wa.me/5511981599583?text=${encodeURIComponent(linhas.join("\n"))}`;
}

document.querySelectorAll(".botao-comprar").forEach(botao => {
    botao.addEventListener("click", () => {
        produtoAtual = botao.dataset.produto;
        if (!produtoAtual) {
            return;
        }

        modoCheckoutCarrinho = false;
        formularioCompra.reset();
        produtoSelecionado.textContent = produtoAtual;
        nomeComprador.setCustomValidity("");
        cepComprador.setCustomValidity("");
        modalCompra.showModal();
        mostrarEtapaProduto();
    });
});

document.querySelector("#avancar-compra").addEventListener("click", () => {
    if (validarProduto()) {
        mostrarEtapaDados();
    }
});

document.querySelector("#voltar-compra").addEventListener("click", mostrarEtapaProduto);

document.querySelector("#adicionar-carrinho").addEventListener("click", () => {
    const item = obterItemAtual();
    const cliente = obterDadosClienteOpcional();
    const itemExistente = itensCarrinho.find(
        existente => existente.produto === item.produto
            && existente.tamanho === item.tamanho
    );

    if (itemExistente) {
        itemExistente.quantidade += item.quantidade;
    } else {
        itensCarrinho.push(item);
    }

    if (cliente) {
        dadosCliente = cliente;
    } else if (nomeComprador.value.trim() || cepComprador.value.trim()) {
        dadosCliente = null;
    }

    renderizarCarrinho();
    salvarCarrinho();
    statusCarrinho.textContent = `Produto adicionado ao carrinho: ${item.produto}.`;
    modalCompra.close();
});

document.querySelector("#enviar-whatsapp").addEventListener("click", () => {
    const cliente = validarDadosCliente();
    if (!cliente || (!modoCheckoutCarrinho && !validarProduto())) {
        return;
    }

    const items = modoCheckoutCarrinho ? itensCarrinho : [obterItemAtual()];
    dadosCliente = cliente;
    salvarCarrinho();
    window.location.assign(criarMensagemWhatsApp(items, cliente));
});

document.querySelector("#finalizar-carrinho").addEventListener("click", () => {
    if (itensCarrinho.length === 0) {
        return;
    }

    if (dadosCliente) {
        window.location.assign(criarMensagemWhatsApp(itensCarrinho, dadosCliente));
        return;
    }

    modoCheckoutCarrinho = true;
    produtoAtual = "";
    formularioCompra.reset();
    nomeComprador.setCustomValidity("");
    cepComprador.setCustomValidity("");
    modalCompra.showModal();
    mostrarEtapaDados();
});

document.querySelector("#limpar-carrinho").addEventListener("click", () => {
    itensCarrinho.splice(0);
    dadosCliente = null;
    renderizarCarrinho();
    salvarCarrinho();
    statusCarrinho.textContent = "Carrinho limpo.";
});

document.querySelector(".fechar-modal").addEventListener("click", () => {
    modalCompra.close();
});

formularioCompra.addEventListener("submit", evento => {
    evento.preventDefault();
});

modalCompra.addEventListener("click", evento => {
    if (evento.target === modalCompra) {
        modalCompra.close();
    }
});

nomeComprador.addEventListener("input", () => {
    nomeComprador.setCustomValidity("");
});

cepComprador.addEventListener("input", () => {
    const numeros = cepComprador.value.replace(/\D/g, "").slice(0, 8);
    cepComprador.value = numeros.length > 5
        ? `${numeros.slice(0, 5)}-${numeros.slice(5)}`
        : numeros;
    cepComprador.setCustomValidity("");
});

carregarCarrinho();
renderizarCarrinho();
