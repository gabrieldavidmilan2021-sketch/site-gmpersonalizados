const CHAVE_CARRINHO = "gm-personalizados-carrinho";
const itensCarrinho = [];

function animarCurvasSazonais() {
    const separador = document.querySelector(".separador-sazonal");
    const canvas = document.querySelector("#curvas-sazonais");
    if (!separador || !canvas) {
        return;
    }

    const contexto = canvas.getContext("2d");
    if (!contexto) {
        return;
    }

    let largura = 0;
    let altura = 0;
    let frameId = 0;

    function redimensionar() {
        const escala = Math.min(window.devicePixelRatio || 1, 2);
        const retangulo = separador.getBoundingClientRect();
        largura = retangulo.width;
        altura = retangulo.height;
        canvas.width = Math.round(largura * escala);
        canvas.height = Math.round(altura * escala);
        canvas.style.width = `${largura}px`;
        canvas.style.height = `${altura}px`;
        contexto.setTransform(escala, 0, 0, escala, 0, 0);
    }

    function desenhar(tempo = 0) {
        contexto.clearRect(0, 0, largura, altura);
        const centroX = largura / 2;
        const centroY = altura / 2;
        const alcance = Math.min(largura * 0.34, 420);

        for (let faixa = 0; faixa < 3; faixa += 1) {
            const fase = tempo * 0.0007 + faixa * 0.7;
            const ondulacao = 7 + faixa * 4;

            contexto.beginPath();
            contexto.moveTo(0, centroY + Math.sin(fase) * ondulacao);
            contexto.bezierCurveTo(
                centroX - alcance, centroY - 32 - faixa * 7 + Math.sin(fase) * ondulacao,
                centroX - alcance * 0.35, centroY + 30 + faixa * 5,
                centroX - 34, centroY
            );
            contexto.moveTo(largura, centroY + Math.sin(fase + Math.PI) * ondulacao);
            contexto.bezierCurveTo(
                centroX + alcance, centroY - 32 - faixa * 7 + Math.sin(fase) * ondulacao,
                centroX + alcance * 0.35, centroY + 30 + faixa * 5,
                centroX + 34, centroY
            );

            contexto.strokeStyle = faixa === 0
                ? "rgba(244, 180, 0, 0.82)"
                : `rgba(244, 180, 0, ${0.28 - faixa * 0.06})`;
            contexto.lineWidth = faixa === 0 ? 1.4 : 0.8;
            contexto.stroke();
        }

        for (let i = 0; i < 14; i += 1) {
            const lado = i % 2 === 0 ? -1 : 1;
            const progresso = ((tempo * 0.000035 * (lado === -1 ? 1 : -1) + i / 14) % 1 + 1) % 1;
            const x = lado === -1
                ? progresso * (centroX - 48)
                : largura - progresso * (centroX - 48);
            const y = centroY + Math.sin(progresso * Math.PI * 2 + tempo * 0.0015 + i) * (12 + i % 3 * 5);

            contexto.beginPath();
            contexto.arc(x, y, i % 4 === 0 ? 2.2 : 1.2, 0, Math.PI * 2);
            contexto.fillStyle = i % 4 === 0 ? "rgba(255, 225, 135, 0.9)" : "rgba(244, 180, 0, 0.48)";
            contexto.fill();
        }

        frameId = window.requestAnimationFrame(desenhar);
    }

    redimensionar();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        frameId = window.requestAnimationFrame(desenhar);
    } else {
        desenhar(0);
        window.cancelAnimationFrame(frameId);
    }

    const observador = new ResizeObserver(redimensionar);
    observador.observe(separador);
}

animarCurvasSazonais();

const modalCompra = document.querySelector("#modal-compra");
const formularioCompra = document.querySelector("#formulario-compra");
const etapaProduto = document.querySelector("#etapa-produto");
const etapaOpcoes = document.querySelector("#etapa-opcoes");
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
const descricaoProduto = document.querySelector("#descricao-produto");
const precoSelecionado = document.querySelector("#preco-selecionado");
const produtoSelecionadoOpcoes = document.querySelector("#produto-selecionado-opcoes");
const galeriaModal = document.querySelector("#galeria-modal");
const fotoModal = document.querySelector("#foto-modal");
const fotoAnterior = document.querySelector("#foto-anterior");
const proximaFoto = document.querySelector("#proxima-foto");
const contadorFotos = document.querySelector("#contador-fotos");
const itensCarrinhoElemento = document.querySelector("#itens-carrinho");
const carrinhoVazio = document.querySelector("#carrinho-vazio");
const resumoCarrinho = document.querySelector("#resumo-carrinho");
const totalItensCarrinho = document.querySelector("#total-itens-carrinho");
const valorTotalCarrinho = document.querySelector("#valor-total-carrinho");
const statusCarrinho = document.querySelector("#status-carrinho");
const siteHeader = document.querySelector(".site-header");
const menuToggle = document.querySelector("#menu-toggle");
const linkCarrinho = document.querySelector("#link-carrinho");

let produtoAtual = "";
let fotosProdutoAtual = [];
let indiceFotoAtual = 0;
let descricaoProdutoAtual = "";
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

function parsearPreco(valor) {
    const texto = String(valor || "").trim();
    const numeroTexto = texto.replace(/[^\d,.-]/g, "");
    const numero = numeroTexto.includes(",")
        ? numeroTexto.replace(/\./g, "").replace(",", ".")
        : numeroTexto;
    const preco = Number(numero);
    return Number.isFinite(preco) && preco > 0 ? Math.round(preco * 100) : null;
}

function formatarPreco(centavos) {
    if (!Number.isInteger(centavos) || centavos < 0) {
        return "Preço não definido";
    }

    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    }).format(centavos / 100);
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
                    if (!Number.isInteger(item.precoUnitario)) {
                        item.precoUnitario = null;
                    }
                    if (!Array.isArray(item.fotos)) {
                        item.fotos = [];
                    }
                    if (!Number.isInteger(item.indiceFoto)) {
                        item.indiceFoto = 0;
                    }
                    itensCarrinho.push(item);
                }
            });
        }

    } catch (erro) {
        console.error("Não foi possível carregar os dados salvos do carrinho.", erro);
        informarStatus("Não foi possível carregar os dados salvos do carrinho.");
    }
}

function salvarCarrinho() {
    try {
        localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(itensCarrinho));
    } catch (erro) {
        console.error("Não foi possível salvar o carrinho neste navegador.", erro);
        informarStatus("Não foi possível salvar o carrinho neste navegador.");
    }
}

function mostrarEtapaDados() {
    etapaProduto.hidden = true;
    etapaOpcoes.hidden = true;
    etapaDados.hidden = false;
    etiquetaEtapa.textContent = "DADOS DO PEDIDO";
    tituloModal.textContent = modoCheckoutCarrinho
        ? "Dados para finalizar o pedido"
        : "Como podemos entregar?";
    document.querySelector("#voltar-dados").hidden = modoCheckoutCarrinho;
    document.querySelector("#enviar-whatsapp").innerHTML = modoCheckoutCarrinho
        ? 'Enviar pedido pelo WhatsApp <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>'
        : 'Finalizar pelo WhatsApp <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>';
    nomeComprador.focus();
}

function mostrarEtapaProduto() {
    etapaDados.hidden = true;
    etapaOpcoes.hidden = true;
    etapaProduto.hidden = false;
    etiquetaEtapa.textContent = "ESCOLHA SUA PEÇA";
    tituloModal.textContent = produtoAtual;
    document.querySelector("#abrir-opcoes").disabled =
        !fotosProdutoAtual[indiceFotoAtual]
        || !Number.isInteger(fotosProdutoAtual[indiceFotoAtual].preco);
}

function mostrarEtapaOpcoes() {
    etapaProduto.hidden = true;
    etapaDados.hidden = true;
    etapaOpcoes.hidden = false;
    etiquetaEtapa.textContent = "PERSONALIZE SEU PEDIDO";
    tituloModal.textContent = "Escolha cor, tamanho e quantidade";
    produtoSelecionadoOpcoes.textContent = produtoAtual;
    tamanhoProduto.focus();
}

function validarProduto() {
    const foto = fotosProdutoAtual[indiceFotoAtual];
    if (!foto || !Number.isInteger(foto.preco)) {
        informarStatus("Cadastre a foto e o preço deste produto antes de continuar.");
        return false;
    }

    return tamanhoProduto.reportValidity()
        && quantidadeProduto.reportValidity()
        && (!corProduto || corProduto.reportValidity());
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
    const fotoSelecionada = fotosProdutoAtual[indiceFotoAtual];
    return {
        produto: produtoAtual,
        tamanho: tamanhoProduto.value,
        quantidade: Number(quantidadeProduto.value),
        cor: corProduto ? corProduto.value : "",
        descricao: descricaoProdutoAtual,
        fotos: fotosProdutoAtual,
        indiceFoto: indiceFotoAtual,
        foto: fotoSelecionada ? fotoSelecionada.url : "",
        precoUnitario: fotoSelecionada ? fotoSelecionada.preco : null
    };
}

function mostrarFotoAtual() {
    if (!fotoModal || fotosProdutoAtual.length === 0) {
        return;
    }

    const foto = fotosProdutoAtual[indiceFotoAtual];
    fotoModal.src = foto.url;
    fotoModal.alt = `${produtoAtual} - foto ${indiceFotoAtual + 1}`;
    if (precoSelecionado) {
        precoSelecionado.textContent = Number.isInteger(foto.preco)
            ? `Preço: ${formatarPreco(foto.preco)}`
            : "Preço não cadastrado para esta foto.";
    }
    const botaoOpcoes = document.querySelector("#abrir-opcoes");
    if (botaoOpcoes) {
        botaoOpcoes.disabled = !Number.isInteger(foto.preco);
    }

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

    const imagemPrincipal = card
        ? card.querySelector(".imagem-produto img")
        : null;
    const nomeFotoPrincipal = card && card.dataset.fotoPrincipal
        ? card.dataset.fotoPrincipal.trim()
        : "";
    const fotoPrincipal = nomeFotoPrincipal
        ? new URL(nomeFotoPrincipal, document.baseURI).href
        : imagemPrincipal
            ? imagemPrincipal.src
            : "";
    const precoVisivel = card ? card.querySelector(".preco-produto") : null;
    const precoPrincipal = card
        ? parsearPreco(card.dataset.precoPrincipal)
            || parsearPreco(precoVisivel ? precoVisivel.textContent : "")
        : null;

    if (fotoPrincipal) {
        fotosProdutoAtual.push({
            url: fotoPrincipal,
            preco: precoPrincipal
        });
    }

    const templateFotoSecundaria = card
        ? card.querySelector("template.foto-secundaria-produto")
        : null;
    const imagemSecundariaTemplate = templateFotoSecundaria
        ? templateFotoSecundaria.content.querySelector("img")
        : null;
    const nomeFotoSecundaria = card
        ? (card.dataset.fotoSecundaria || "").trim()
            || (imagemSecundariaTemplate
                ? (imagemSecundariaTemplate.getAttribute("src") || "").trim()
                : "")
        : "";
    if (nomeFotoSecundaria) {
        fotosProdutoAtual.push(
            {
                url: new URL(nomeFotoSecundaria, document.baseURI).href,
                preco: card ? parsearPreco(card.dataset.precoSecundario) : null
            }
        );
    }

    descricaoProdutoAtual = card && card.dataset.descricao
        ? card.dataset.descricao.trim()
        : "";
    if (descricaoProduto) {
        descricaoProduto.textContent = descricaoProdutoAtual
            || "Adicione a descrição deste produto no campo data-descricao do card.";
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
        const areaImagem = card.querySelector(".imagem-produto");
        if (!areaImagem) {
            return;
        }

        let imagem = areaImagem.querySelector("img");
        if (!imagem) {
            imagem = document.createElement("img");
            areaImagem.append(imagem);
        }

        const nomeFotoAtual = imagem.getAttribute("src")?.trim();
        const nomeFoto = nomeFotoAtual || card.dataset.fotoPrincipal.trim();
        if (!nomeFoto) {
            return;
        }

        card.dataset.fotoPrincipal = nomeFoto;
        imagem.src = new URL(nomeFoto, document.baseURI).href;
        const titulo = card.querySelector("h3");
        imagem.alt = titulo ? titulo.textContent : "";
        areaImagem.classList.add("imagem-com-foto");
    });
}

function slugProduto(nome) {
    return nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
        .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function prepararLinksProdutos() {
    const idsUsados = new Set();

    document.querySelectorAll(".produto").forEach(card => {
        const nome = card.dataset.produto || card.querySelector("h3")?.textContent || "Produto";
        const slugBase = slugProduto(nome) || "produto";
        let slug = slugBase;
        let indice = 2;

        while (idsUsados.has(slug) || (document.getElementById(slug) && document.getElementById(slug) !== card)) {
            slug = `${slugBase}-${indice}`;
            indice += 1;
        }

        idsUsados.add(slug);
        card.id = slug;
    });

    let hashProduto = "";
    try {
        hashProduto = decodeURIComponent(window.location.hash.slice(1));
    } catch {
        hashProduto = window.location.hash.slice(1);
    }
    const alvo = hashProduto ? document.getElementById(hashProduto) : null;
    if (alvo) {
        requestAnimationFrame(() => {
            alvo.scrollIntoView({ behavior: "smooth", block: "center" });
            alvo.classList.add("produto-compartilhado");
        });
    }
}

function urlCompartilhamentoProduto(card) {
    if (!card.id) {
        const nome = card.dataset.produto || card.querySelector("h3")?.textContent || "Produto";
        card.id = slugProduto(nome) || "produto";
    }
    return `${window.location.href.split("#")[0]}#${encodeURIComponent(card.id)}`;
}

function mensagemCompartilhamento(card) {
    const nome = card.dataset.produto || card.querySelector("h3")?.textContent || "Produto";
    const preco = card.querySelector(".preco-produto")?.textContent.replace(/^Preço:\s*/i, "").trim() || "";
    return `Olá! Tenho interesse em ${nome}${preco ? ` - ${preco}` : ""}. Pode me passar mais informações? ${urlCompartilhamentoProduto(card)}`;
}

function compartilharWhatsApp(card) {
    const texto = mensagemCompartilhamento(card);
    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, "_blank", "noopener,noreferrer");
}

function baixarArquivo(blob, nome) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = nome;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function carregarImagemParaCanvas(src) {
    return new Promise((resolve, reject) => {
        const imagem = new Image();
        imagem.crossOrigin = "anonymous";
        imagem.onload = () => resolve(imagem);
        imagem.onerror = reject;
        imagem.src = src;
    });
}

async function criarStoryProduto(card) {
    const imagemCard = card.querySelector(".imagem-produto img");
    if (!imagemCard?.src) {
        throw new Error("Imagem do produto não encontrada.");
    }

    const imagem = await carregarImagemParaCanvas(imagemCard.src);
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const contexto = canvas.getContext("2d");
    const nome = card.dataset.produto || card.querySelector("h3")?.textContent || "Produto";
    const preco = card.querySelector(".preco-produto")?.textContent.replace(/^Preço:\s*/i, "").trim() || "";

    contexto.fillStyle = "#0d0f12";
    contexto.fillRect(0, 0, canvas.width, canvas.height);
    contexto.fillStyle = "#f4b400";
    contexto.fillRect(0, 0, canvas.width, 28);

    contexto.fillStyle = "#ffffff";
    contexto.font = "800 54px Arial";
    contexto.textAlign = "center";
    contexto.fillText("G&M PERSONALIZADOS", 540, 150);

    contexto.fillStyle = "#f5f5f2";
    contexto.beginPath();
    contexto.roundRect(75, 230, 930, 930, 38);
    contexto.fill();

    const margem = 40;
    const areaLargura = 930 - margem * 2;
    const areaAltura = 930 - margem * 2;
    const escala = Math.min(areaLargura / imagem.naturalWidth, areaAltura / imagem.naturalHeight);
    const largura = imagem.naturalWidth * escala;
    const altura = imagem.naturalHeight * escala;
    contexto.drawImage(imagem, 540 - largura / 2, 695 - altura / 2, largura, altura);

    contexto.fillStyle = "#ffffff";
    contexto.font = "800 68px Arial";
    contexto.fillText(nome, 540, 1285);
    if (preco) {
        contexto.fillStyle = "#f4b400";
        contexto.font = "800 74px Arial";
        contexto.fillText(preco, 540, 1405);
    }
    contexto.fillStyle = "#b8bac0";
    contexto.font = "38px Arial";
    contexto.fillText("Roupas personalizadas", 540, 1510);

    contexto.fillStyle = "#f4b400";
    contexto.beginPath();
    contexto.roundRect(210, 1630, 660, 120, 60);
    contexto.fill();
    contexto.fillStyle = "#101010";
    contexto.font = "800 42px Arial";
    contexto.fillText("CONFIRA PELO LINK", 540, 1708);

    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Não foi possível criar o story.")), "image/png");
    });
}

async function compartilharStoryInstagram(card) {
    try {
        const blob = await criarStoryProduto(card);
        const nome = (card.dataset.produto || "produto").toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const arquivo = new File([blob], `${nome}-story.png`, { type: "image/png" });

        if (navigator.canShare && navigator.canShare({ files: [arquivo] }) && navigator.share) {
            await navigator.share({
                files: [arquivo],
                title: card.dataset.produto || "Produto",
                text: "G&M Personalizados"
            });
            informarStatus("Story pronto enviado para o compartilhamento.");
            return;
        }

        baixarArquivo(blob, `${nome}-story.png`);
        informarStatus("Story pronto baixado. Abra o Instagram e escolha a imagem no Stories.");
        window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
    } catch (erro) {
        if (erro?.name !== "AbortError") {
            informarStatus("Não foi possível preparar o story deste produto.");
        }
    }
}

async function compartilharGeral(card) {
    const dados = {
        title: card.dataset.produto || "Produto G&M",
        text: mensagemCompartilhamento(card),
        url: urlCompartilhamentoProduto(card)
    };

    if (navigator.share) {
        try {
            await navigator.share(dados);
            return;
        } catch (erro) {
            if (erro?.name === "AbortError") {
                return;
            }
        }
    }

    if (navigator.clipboard) {
        await navigator.clipboard.writeText(dados.text);
        informarStatus("Link e mensagem copiados.");
    }
}

async function copiarLinkProduto(card) {
    const link = urlCompartilhamentoProduto(card);

    try {
        await navigator.clipboard.writeText(link);
    } catch {
        const campo = document.createElement("textarea");
        campo.value = link;
        campo.setAttribute("readonly", "");
        campo.style.position = "fixed";
        campo.style.opacity = "0";
        document.body.append(campo);
        campo.select();
        document.execCommand("copy");
        campo.remove();
    }

    informarStatus("Link do produto copiado.");
}

function prepararBotoesCompartilhamento() {
    document.querySelectorAll(".produto").forEach(card => {
        if (card.querySelector(".acoes-card-produto")) {
            return;
        }

        const botaoComprar = card.querySelector(".botao-comprar");
        if (!botaoComprar || botaoComprar.disabled || !botaoComprar.dataset.produto) {
            return;
        }

        const acoes = document.createElement("div");
        acoes.className = "acoes-card-produto";

        const botaoCompartilhar = document.createElement("div");
        botaoCompartilhar.className = "compartilhar-card";
        botaoCompartilhar.innerHTML = `
            <button type="button" class="botao-compartilhar abrir-opcoes-compartilhar" aria-label="Opções de compartilhamento" aria-expanded="false">
                <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
            </button>
            <div class="menu-compartilhar" hidden>
                <button type="button" data-compartilhar="whatsapp"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> WhatsApp</button>
                <button type="button" data-compartilhar="instagram"><i class="fa-brands fa-instagram" aria-hidden="true"></i> Story</button>
                <button type="button" data-compartilhar="geral"><i class="fa-solid fa-share-nodes" aria-hidden="true"></i> Compartilhar</button>
                <button type="button" data-compartilhar="link"><i class="fa-solid fa-link" aria-hidden="true"></i> Copiar link</button>
            </div>`;

        botaoComprar.before(acoes);
        acoes.append(botaoComprar, botaoCompartilhar);

        const gatilho = botaoCompartilhar.querySelector(".abrir-opcoes-compartilhar");
        const menu = botaoCompartilhar.querySelector(".menu-compartilhar");
        gatilho.addEventListener("click", evento => {
            evento.stopPropagation();
            menu.hidden = !menu.hidden;
            gatilho.setAttribute("aria-expanded", String(!menu.hidden));
        });

        botaoCompartilhar.querySelector('[data-compartilhar="whatsapp"]').addEventListener("click", () => compartilharWhatsApp(card));
        botaoCompartilhar.querySelector('[data-compartilhar="instagram"]').addEventListener("click", () => compartilharStoryInstagram(card));
        botaoCompartilhar.querySelector('[data-compartilhar="geral"]').addEventListener("click", () => compartilharGeral(card));
        botaoCompartilhar.querySelector('[data-compartilhar="link"]').addEventListener("click", () => copiarLinkProduto(card));
    });

    document.addEventListener("click", evento => {
        if (!evento.target.closest(".compartilhar-card")) {
            document.querySelectorAll(".compartilhar-card .menu-compartilhar").forEach(menu => {
                menu.hidden = true;
                menu.parentElement.querySelector(".abrir-opcoes-compartilhar")?.setAttribute("aria-expanded", "false");
            });
        }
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

        const imagem = document.createElement("img");
        imagem.className = "foto-item-carrinho";
        const fotoSalva = item.fotos[item.indiceFoto];
        imagem.src = item.foto || (fotoSalva ? fotoSalva.url : "");
        imagem.alt = `Foto de ${item.produto}`;
        imagem.hidden = !imagem.src;

        const detalhes = document.createElement("div");
        detalhes.className = "detalhes-item-carrinho";
        const nome = document.createElement("h3");
        nome.textContent = item.produto;
        const descricao = document.createElement("p");
        descricao.textContent = item.descricao || "";
        descricao.hidden = !item.descricao;

        const personalizacao = document.createElement("div");
        personalizacao.className = "edicao-item-carrinho";
        const campo = (rotulo, controle) => {
            const label = document.createElement("label");
            label.textContent = rotulo;
            label.append(controle);
            personalizacao.append(label);
        };
        const atualizarItem = () => {
            salvarCarrinho();
            renderizarCarrinho();
        };

        if (item.fotos.length > 1) {
            const fotoSelect = document.createElement("select");
            fotoSelect.setAttribute("aria-label", `Foto de ${item.produto}`);
            item.fotos.forEach((foto, fotoIndice) => {
                const opcao = document.createElement("option");
                opcao.value = String(fotoIndice);
                opcao.textContent = `Foto ${fotoIndice + 1} — ${formatarPreco(foto.preco)}`;
                fotoSelect.append(opcao);
            });
            fotoSelect.value = String(item.indiceFoto);
            fotoSelect.addEventListener("change", () => {
                item.indiceFoto = Number(fotoSelect.value);
                const foto = item.fotos[item.indiceFoto];
                item.foto = foto.url;
                item.precoUnitario = foto.preco;
                atualizarItem();
            });
            campo("Modelo", fotoSelect);
        }

        const corSelect = document.createElement("select");
        corSelect.setAttribute("aria-label", `Cor de ${item.produto}`);
        ["Branco", "Preto"].forEach(cor => {
            const opcao = document.createElement("option");
            opcao.value = cor;
            opcao.textContent = cor;
            corSelect.append(opcao);
        });
        corSelect.value = item.cor === "Branco" ? "Branco" : "Preto";
        corSelect.addEventListener("change", () => {
            item.cor = corSelect.value;
            atualizarItem();
        });
        campo("Cor", corSelect);

        const tamanhoSelect = document.createElement("select");
        tamanhoSelect.setAttribute("aria-label", `Tamanho de ${item.produto}`);
        ["P", "M", "G", "GG"].forEach(tamanho => {
            const opcao = document.createElement("option");
            opcao.value = tamanho;
            opcao.textContent = tamanho;
            tamanhoSelect.append(opcao);
        });
        tamanhoSelect.value = ["P", "M", "G", "GG"].includes(item.tamanho)
            ? item.tamanho
            : "M";
        tamanhoSelect.addEventListener("change", () => {
            item.tamanho = tamanhoSelect.value;
            atualizarItem();
        });
        campo("Tamanho", tamanhoSelect);

        const quantidadeInput = document.createElement("input");
        quantidadeInput.type = "number";
        quantidadeInput.min = "1";
        quantidadeInput.max = "99";
        quantidadeInput.value = String(item.quantidade);
        quantidadeInput.setAttribute("aria-label", `Quantidade de ${item.produto}`);
        quantidadeInput.addEventListener("change", () => {
            const quantidade = Number(quantidadeInput.value);
            if (Number.isInteger(quantidade) && quantidade >= 1 && quantidade <= 99) {
                item.quantidade = quantidade;
                atualizarItem();
            } else {
                quantidadeInput.value = String(item.quantidade);
            }
        });
        campo("Quantidade", quantidadeInput);

        const preco = document.createElement("p");
        preco.className = "preco-item-carrinho";
        preco.textContent = Number.isInteger(item.precoUnitario)
            ? `Unitário: ${formatarPreco(item.precoUnitario)} · Subtotal: ${formatarPreco(item.precoUnitario * item.quantidade)}`
            : "Preço não definido. Remova e adicione novamente pelo catálogo.";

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

        detalhes.append(nome, descricao, personalizacao, preco);
        linha.append(imagem, detalhes, remover);
        itensCarrinhoElemento.append(linha);
    });

    carrinhoVazio.hidden = itensCarrinho.length > 0;
    resumoCarrinho.hidden = itensCarrinho.length === 0;
    const precosValidos = itensCarrinho.every(item => Number.isInteger(item.precoUnitario));
    const valorTotal = precosValidos
        ? itensCarrinho.reduce((total, item) => total + item.precoUnitario * item.quantidade, 0)
        : null;
    if (valorTotalCarrinho) {
        valorTotalCarrinho.textContent = precosValidos
            ? formatarPreco(valorTotal)
            : "Há item sem preço cadastrado";
    }
    const finalizar = document.querySelector("#finalizar-carrinho");
    if (finalizar) {
        finalizar.disabled = !precosValidos;
    }
}

function criarMensagemWhatsApp(items, cliente) {
    const total = items.reduce(
        (soma, item) => soma + (Number.isInteger(item.precoUnitario)
            ? item.precoUnitario * item.quantidade
            : 0),
        0
    );
    const linhas = [
        "Olá! Quero fazer este pedido:",
        ...items.map(item =>
            `- ${item.produto}`
                + ` | Foto: ${item.foto || "não informada"}`
                + (item.descricao ? ` | Descrição: ${item.descricao}` : "")
                + ` | Tamanho: ${item.tamanho}`
                + (item.cor ? ` | Cor: ${item.cor}` : "")
                + ` | Quantidade: ${item.quantidade}`
                + ` | Unitário: ${formatarPreco(item.precoUnitario)}`
                + ` | Subtotal: ${formatarPreco(Number.isInteger(item.precoUnitario) ? item.precoUnitario * item.quantidade : 0)}`
        ),
        "",
        `Total dos produtos: ${formatarPreco(total)}`,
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

    document.querySelector("#abrir-opcoes").addEventListener("click", () => {
        const foto = fotosProdutoAtual[indiceFotoAtual];
        if (foto && Number.isInteger(foto.preco)) {
            mostrarEtapaOpcoes();
        }
    });

    document.querySelector("#voltar-detalhes").addEventListener("click", mostrarEtapaProduto);
    document.querySelector("#comprar-whatsapp").addEventListener("click", () => {
        if (validarProduto()) {
            modoCheckoutCarrinho = false;
            mostrarEtapaDados();
        }
    });

    document.querySelector("#adicionar-carrinho").addEventListener("click", () => {
        if (!validarProduto()) {
            return;
        }
        const item = obterItemAtual();
        const itemExistente = itensCarrinho.find(
            existente => existente.produto === item.produto
                && existente.tamanho === item.tamanho
                && (existente.cor || "") === item.cor
                && existente.indiceFoto === item.indiceFoto
                && existente.quantidade + item.quantidade <= 99
        );

        if (itemExistente) {
            itemExistente.quantidade += item.quantidade;
        } else {
            itensCarrinho.push(item);
        }

        renderizarCarrinho();
        salvarCarrinho();
        informarStatus(`Produto adicionado ao carrinho: ${item.produto}.`);
        modalCompra.close();
    });

    document.querySelector("#voltar-dados").addEventListener("click", () => {
        if (!modoCheckoutCarrinho) {
            mostrarEtapaOpcoes();
        }
    });

    document.querySelector("#enviar-whatsapp").addEventListener("click", () => {
        const cliente = validarDadosCliente();
        if (
            !cliente
            || (!modoCheckoutCarrinho && !validarProduto())
            || (modoCheckoutCarrinho && itensCarrinho.some(item => !Number.isInteger(item.precoUnitario)))
        ) {
            return;
        }

        const items = modoCheckoutCarrinho ? itensCarrinho : [obterItemAtual()];
        salvarCarrinho();
        window.location.assign(criarMensagemWhatsApp(items, cliente));
    });

    const finalizarCarrinho = document.querySelector("#finalizar-carrinho");
    if (finalizarCarrinho) {
        finalizarCarrinho.addEventListener("click", () => {
            if (itensCarrinho.length === 0) {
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
prepararLinksProdutos();
prepararBotoesCompartilhamento();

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
