const CHAVE_CARRINHO = "gm-personalizados-carrinho";
const CHAVE_CLIENTE = "gm-personalizados-cliente";
const itensCarrinho = [];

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
const corProduto = document.querySelector("#cor-produto");
const galeriaModal = document.querySelector("#galeria-modal");
const fotoModal = document.querySelector("#foto-modal");
const fotoAnterior = document.querySelector("#foto-anterior");
const proximaFoto = document.querySelector("#proxima-foto");
const contadorFotos = document.querySelector("#contador-fotos");
const itensCarrinhoElemento = document.querySelector("#itens-carrinho");
const carrinhoVazio = document.querySelector("#carrinho-vazio");
const resumoCarrinho = document.querySelector("#resumo-carrinho");
const totalItensCarrinho = document.querySelector("#total-itens-carrinho");
const statusCarrinho = document.querySelector("#status-carrinho");
const siteHeader = document.querySelector(".site-header");
const menuToggle = document.querySelector("#menu-toggle");
const linkCarrinho = document.querySelector("#link-carrinho");

let produtoAtual = "";
let fotosProdutoAtual = [];
let indiceFotoAtual = 0;
let dadosCliente = null;
let modoCheckoutCarrinho = false;

function informarStatus(mensagem) {
    if (statusCarrinho) {
        statusCarrinho.textContent = mensagem;
    }
}

function fecharMenu() {
    if (!siteHeader || !menuToggle) {
        return;
    }

    siteHeader.classList.remove("menu-aberto");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
}

if (siteHeader && menuToggle) {
    menuToggle.addEventListener("click", () => {
        const aberto = siteHeader.classList.toggle("menu-aberto");
        menuToggle.setAttribute("aria-expanded", String(aberto));
        menuToggle.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    });

    document.querySelectorAll(".link-menu").forEach(link => {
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
}

function carregarCarrinho() {
    try {
        const itensSalvos = JSON.parse(localStorage.getItem(CHAVE_CARRINHO) || "[]");
        const clienteSalvo = JSON.parse(localStorage.getItem(CHAVE_CLIENTE) || "null");

        if (Array.isArray(itensSalvos)) {
            itensSalvos.forEach(item => {
                if (
                    item
                    && typeof item.produto === "string"
                    && typeof item.tamanho === "string"
                    && Number.isInteger(item.quantidade)
                    && item.quantidade > 0
                    && (item.cor === undefined || typeof item.cor === "string")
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
    } catch (erro) {
        console.error("Não foi possível carregar os dados salvos do carrinho.", erro);
        informarStatus("Não foi possível carregar os dados salvos do carrinho.");
    }
}

function salvarCarrinho() {
    try {
        localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(itensCarrinho));
        localStorage.setItem(CHAVE_CLIENTE, JSON.stringify(dadosCliente));
    } catch (erro) {
        console.error("Não foi possível salvar o carrinho neste navegador.", erro);
        informarStatus("Não foi possível salvar o carrinho neste navegador.");
    }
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
        : "Finalizar pelo WhatsApp";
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
        'Finalizar pelo WhatsApp <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>';
    tamanhoProduto.focus();
}

function validarProduto() {
    return tamanhoProduto.reportValidity()
        && quantidadeProduto.reportValidity()
        && (!corProduto || corProduto.reportValidity());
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

    nomeComprador.setCustomValidity(nome.length < 2 ? "Informe seu nome para continuar." : "");
    if (!nomeComprador.checkValidity()) {
        nomeComprador.reportValidity();
        return null;
    }

    cepComprador.setCustomValidity(cep.length !== 8 ? "Digite um CEP válido com 8 números." : "");
    if (!cepComprador.checkValidity()) {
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
        quantidade: Number(quantidadeProduto.value),
        cor: corProduto ? corProduto.value : ""
    };
}

function mostrarFotoAtual() {
    if (!fotoModal || fotosProdutoAtual.length === 0) {
        return;
    }

    fotoModal.src = fotosProdutoAtual[indiceFotoAtual];
    fotoModal.alt = `${produtoAtual} - foto ${indiceFotoAtual + 1}`;

    const temMaisDeUmaFoto = fotosProdutoAtual.length > 1;
    if (fotoAnterior) {
        fotoAnterior.hidden = !temMaisDeUmaFoto;
    }
    if (proximaFoto) {
        proximaFoto.hidden = !temMaisDeUmaFoto;
    }
    if (contadorFotos) {
        contadorFotos.hidden = !temMaisDeUmaFoto;
        contadorFotos.textContent = `Foto ${indiceFotoAtual + 1} de ${fotosProdutoAtual.length}`;
    }
}

function prepararGaleria(card) {
    if (!galeriaModal || !fotoModal) {
        return;
    }

    fotosProdutoAtual = [];
    indiceFotoAtual = 0;

    const nomeFotoPrincipal = card && card.dataset.fotoPrincipal
        ? card.dataset.fotoPrincipal.trim()
        : "";
    const imagemPrincipal = card
        ? card.querySelector(".imagem-produto img")
        : null;
    const fotoPrincipal = nomeFotoPrincipal
        ? new URL(`../img/${nomeFotoPrincipal}`, document.baseURI).href
        : imagemPrincipal
            ? imagemPrincipal.src
            : "";

    if (fotoPrincipal) {
        fotosProdutoAtual.push(fotoPrincipal);
    }

    const nomeFotoSecundaria = card && card.dataset.fotoSecundaria
        ? card.dataset.fotoSecundaria.trim()
        : "";
    if (nomeFotoSecundaria) {
        fotosProdutoAtual.push(
            new URL(`../img/${nomeFotoSecundaria}`, document.baseURI).href
        );
    }

    galeriaModal.hidden = fotosProdutoAtual.length === 0;
    if (fotosProdutoAtual.length === 0) {
        if (fotoAnterior) {
            fotoAnterior.hidden = true;
        }
        if (proximaFoto) {
            proximaFoto.hidden = true;
        }
        if (contadorFotos) {
            contadorFotos.hidden = true;
        }
        return;
    }

    mostrarFotoAtual();
}

function prepararImagensDosCards() {
    document.querySelectorAll(".produto[data-foto-principal]").forEach(card => {
        const nomeFoto = card.dataset.fotoPrincipal.trim();
        if (!nomeFoto) {
            return;
        }

        const areaImagem = card.querySelector(".imagem-produto");
        if (!areaImagem) {
            return;
        }

        let imagem = areaImagem.querySelector("img");
        if (!imagem) {
            imagem = document.createElement("img");
            areaImagem.append(imagem);
        }

        imagem.src = new URL(`../img/${nomeFoto}`, document.baseURI).href;
        const titulo = card.querySelector("h3");
        imagem.alt = titulo ? titulo.textContent : "";
    });
}

function atualizarContadorCarrinho() {
    const quantidadeTotal = itensCarrinho.reduce(
        (total, item) => total + item.quantidade,
        0
    );

    document.querySelectorAll("#contador-carrinho").forEach(contador => {
        contador.textContent = quantidadeTotal;
    });

    if (linkCarrinho) {
        linkCarrinho.setAttribute(
            "aria-label",
            `Carrinho: ${quantidadeTotal} ${quantidadeTotal === 1 ? "item" : "itens"}`
        );
    }

    if (totalItensCarrinho) {
        totalItensCarrinho.textContent =
            `${quantidadeTotal} ${quantidadeTotal === 1 ? "item" : "itens"}`;
    }
}

function renderizarCarrinho() {
    atualizarContadorCarrinho();

    if (!itensCarrinhoElemento || !carrinhoVazio || !resumoCarrinho) {
        return;
    }

    itensCarrinhoElemento.replaceChildren();
    itensCarrinho.forEach((item, indice) => {
        const linha = document.createElement("article");
        linha.className = "item-carrinho";

        const detalhes = document.createElement("div");
        const nome = document.createElement("h3");
        nome.textContent = item.produto;
        const especificacoes = document.createElement("p");
        especificacoes.textContent = [
            `Tamanho: ${item.tamanho}`,
            item.cor ? `Cor: ${item.cor}` : "",
            `Quantidade: ${item.quantidade}`
        ].filter(Boolean).join(" · ");

        const remover = document.createElement("button");
        remover.className = "remover-item";
        remover.type = "button";
        remover.setAttribute("aria-label", `Remover ${item.produto} do carrinho`);
        remover.innerHTML = '<i class="fa-solid fa-trash" aria-hidden="true"></i>';
        remover.addEventListener("click", () => {
            itensCarrinho.splice(indice, 1);
            renderizarCarrinho();
            salvarCarrinho();
            informarStatus(`${item.produto} removido do carrinho.`);
        });

        detalhes.append(nome, especificacoes);
        linha.append(detalhes, remover);
        itensCarrinhoElemento.append(linha);
    });

    carrinhoVazio.hidden = itensCarrinho.length > 0;
    resumoCarrinho.hidden = itensCarrinho.length === 0;
}

function criarMensagemWhatsApp(items, cliente) {
    const linhas = [
        "Olá! Quero fazer este pedido:",
        ...items.map(item =>
            `- ${item.produto} | Tamanho: ${item.tamanho}`
                + (item.cor ? ` | Cor: ${item.cor}` : "")
                + ` | Quantidade: ${item.quantidade}`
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

function abrirCompra(produto, card) {
    produtoAtual = produto;
    modoCheckoutCarrinho = false;
    formularioCompra.reset();
    produtoSelecionado.textContent = produtoAtual;
    nomeComprador.setCustomValidity("");
    cepComprador.setCustomValidity("");
    prepararGaleria(card);
    modalCompra.showModal();
    mostrarEtapaProduto();
}

if (modalCompra && formularioCompra) {
    document.querySelectorAll(".botao-comprar").forEach(botao => {
        botao.addEventListener("click", () => {
            const produto = botao.dataset.produto;
            if (produto) {
                abrirCompra(produto, botao.closest(".produto"));
            }
        });
    });

    document.querySelectorAll(".produto-roupa-ativo").forEach(card => {
        const abrirDetalhes = () => {
            if (card.dataset.produto) {
                abrirCompra(card.dataset.produto, card);
            }
        };

        card.addEventListener("click", evento => {
            if (!evento.target.closest("button, a, input, select")) {
                abrirDetalhes();
            }
        });

        card.addEventListener("keydown", evento => {
            if (evento.target === card && (evento.key === "Enter" || evento.key === " ")) {
                evento.preventDefault();
                abrirDetalhes();
            }
        });
    });

    if (fotoAnterior) {
        fotoAnterior.addEventListener("click", () => {
            if (fotosProdutoAtual.length < 2) {
                return;
            }
            indiceFotoAtual = (indiceFotoAtual - 1 + fotosProdutoAtual.length)
                % fotosProdutoAtual.length;
            mostrarFotoAtual();
        });
    }
    if (proximaFoto) {
        proximaFoto.addEventListener("click", () => {
            if (fotosProdutoAtual.length < 2) {
                return;
            }
            indiceFotoAtual = (indiceFotoAtual + 1) % fotosProdutoAtual.length;
            mostrarFotoAtual();
        });
    }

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
                && (existente.cor || "") === item.cor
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
        informarStatus(`Produto adicionado ao carrinho: ${item.produto}.`);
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

    const finalizarCarrinho = document.querySelector("#finalizar-carrinho");
    if (finalizarCarrinho) {
        finalizarCarrinho.addEventListener("click", () => {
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
    }

    const limparCarrinho = document.querySelector("#limpar-carrinho");
    if (limparCarrinho) {
        limparCarrinho.addEventListener("click", () => {
            itensCarrinho.splice(0);
            dadosCliente = null;
            renderizarCarrinho();
            salvarCarrinho();
            informarStatus("Carrinho limpo.");
        });
    }

    document.querySelector(".fechar-modal").addEventListener("click", () => {
        modalCompra.close();
    });

    formularioCompra.addEventListener("submit", evento => evento.preventDefault());
    modalCompra.addEventListener("click", evento => {
        if (evento.target === modalCompra) {
            modalCompra.close();
        }
    });

    nomeComprador.addEventListener("input", () => nomeComprador.setCustomValidity(""));
    cepComprador.addEventListener("input", () => {
        const numeros = cepComprador.value.replace(/\D/g, "").slice(0, 8);
        cepComprador.value = numeros.length > 5
            ? `${numeros.slice(0, 5)}-${numeros.slice(5)}`
            : numeros;
        cepComprador.setCustomValidity("");
    });
}

carregarCarrinho();
renderizarCarrinho();
prepararImagensDosCards();

function iniciarEfeitosVisuais() {
    const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const elementosRevelar = document.querySelectorAll(".titulo-secao, .produto, .qualidades > div");

    if (!reduzirMovimento && "IntersectionObserver" in window) {
        const observadorRevelar = new IntersectionObserver(entradas => {
            entradas.forEach(entrada => {
                if (entrada.isIntersecting) {
                    entrada.target.classList.add("visivel");
                    observadorRevelar.unobserve(entrada.target);
                }
            });
        }, { threshold: 0.12 });

        elementosRevelar.forEach((elemento, indice) => {
            elemento.classList.add("revelar");
            elemento.style.setProperty("--atraso-revelar", `${(indice % 4) * 65}ms`);
            observadorRevelar.observe(elemento);
        });
    }

    if (!reduzirMovimento && window.matchMedia("(pointer: fine)").matches) {
        document.querySelectorAll(".produto").forEach(card => {
            card.addEventListener("pointermove", evento => {
                if (evento.pointerType !== "mouse") {
                    return;
                }
                const limites = card.getBoundingClientRect();
                card.style.setProperty("--pointer-x", `${evento.clientX - limites.left}px`);
                card.style.setProperty("--pointer-y", `${evento.clientY - limites.top}px`);

                if (card.classList.contains("produto-destaque")) {
                    const posicaoX = (evento.clientX - limites.left) / limites.width - 0.5;
                    const posicaoY = (evento.clientY - limites.top) / limites.height - 0.5;
                    card.style.setProperty("--tilt-x", `${(-posicaoY * 7).toFixed(2)}deg`);
                    card.style.setProperty("--tilt-y", `${(posicaoX * 7).toFixed(2)}deg`);
                }
            });

            if (card.classList.contains("produto-destaque")) {
                card.addEventListener("pointerleave", () => {
                    card.style.setProperty("--tilt-x", "0deg");
                    card.style.setProperty("--tilt-y", "0deg");
                });
            }
        });
    }
}

iniciarEfeitosVisuais();
