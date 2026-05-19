// 1. Modelagem de Dados (OOP) conforme exigências do roteiro
class Viagem {
    constructor(foto, destino, pais, lat, lon) {
        this.id = Date.now();
        this.foto = foto;
        this.destino = destino;
        this.pais = pais;
        this.localizacao = { lat, lon };
        this.dataCriacao = new Date();
    }

    obterCoordenadas() {
        return `Lat: ${this.localizacao.lat.toFixed(2)}, Lon: ${this.localizacao.lon.toFixed(2)}`;
    }

    get resumo() {
        return `Capturada em: ${this.dataCriacao.toLocaleDateString()} `
    }

    renderizarCard() {
        const card = document.createElement('div');
        card.className = 'card-foto';
        card.id = `card-${this.id}`;

        card.innerHTML = `
            <img src="${this.foto}" alt="${this.destino}">
            <div class="card-info">
                <h3>${this.destino} (${this.pais})</h3>
                <p>${this.resumo}</p>
                <div class="card-coordenadas">
                    📍 ${this.obterCoordenadas()} <br>
                    <a href="https://www.google.com/maps?q=${this.localizacao.lat},${this.localizacao.lon}" target="_blank">Ver no Mapa</a>
                </div>
                <button class="btn-deletar">Remover Card</button>
            </div>
        `;

        const btnDeletar = card.querySelector('.btn-deletar');
        btnDeletar.addEventListener('click', () => this.removerCard(card));

        return card;
    }

    removerCard(elementoCard) {
        elementoCard.remove();
    }
}

// Elementos do DOM
const btnAdicionar = document.querySelector('#btn-adicionar');
const galeria = document.querySelector('#galeria');
const btnGeo = document.querySelector('#btn-geo');
const btnCamera = document.querySelector('#btn-camera');
const btnTirarFoto = document.querySelector('#btn-tirar-foto');
const videoElement = document.querySelector('#video-preview');
const canvasElement = document.querySelector('#canvas-foto');

let streamGlobal = null; // Guarda o fluxo da câmera aberto para poder fechar depois

// Evento: Adicionar Item ao Mural
btnAdicionar.addEventListener('click', () => {
    const url = document.querySelector('#ipt-url').value;
    const legenda = document.querySelector('#ipt-legenda').value;
    const lat = parseFloat(document.querySelector('#ipt-lat').value) || 0;
    const lon = parseFloat(document.querySelector('#ipt-lon').value) || 0;

    if (!url || !legenda) return alert('Por favor, insira ou capture uma foto e adicione a legenda');

    const novaViagem = new Viagem(url, legenda, "Registrado", lat, lon);

    const cardElemento = novaViagem.renderizarCard();
    galeria.prepend(cardElemento);

    // Limpar o formulário completo
    document.querySelectorAll('.form-card input').forEach(i => i.value = '');
    videoElement.style.display = "none";
    btnTirarFoto.style.display = "none";
});

// Evento: Buscar Geolocalização via GPS do hardware
btnGeo.addEventListener('click', () => {
    if (navigator.geolocation) {
        btnGeo.textContent = "Buscando...";
        navigator.geolocation.getCurrentPosition(
            (position) => {
                document.querySelector('#ipt-lat').value = position.coords.latitude;
                document.querySelector('#ipt-lon').value = position.coords.longitude;
                btnGeo.textContent = "📍 Localização Atual";
            },
            () => {
                alert("Não foi possível acessar seu GPS.");
                btnGeo.textContent = "📍 Localização Atual";
            }
        );
    }
});

// Evento: Ligar a Câmera
btnCamera.addEventListener('click', async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamGlobal = stream;
        videoElement.srcObject = stream;

        videoElement.style.display = "block";
        btnTirarFoto.style.display = "block"; // Revela o botão de captura
        btnCamera.textContent = "🔄 Câmera Ligada";
    } catch (err) {
        console.error(err);
        alert("Permissão da câmera recusada ou hardware indisponível.");
    }
});

// NOVO EVENTO: Congelar o vídeo e gerar uma Foto Real de verdade
btnTirarFoto.addEventListener('click', () => {
    if (!streamGlobal) return;

    // Configura o tamanho da foto baseado nas dimensões reais do vídeo
    canvasElement.width = videoElement.videoWidth;
    canvasElement.height = videoElement.videoHeight;

    // Desenha o frame atual do vídeo dentro do canvas invisível
    const ctx = canvasElement.getContext('2d');
    ctx.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);

    // Transforma o desenho do canvas em uma URL de imagem real (Base64)
    const fotoGeradaBase64 = canvasElement.toDataURL('image/jpeg');

    // Joga a imagem criada direto no input de URL do seu projeto!
    document.querySelector('#ipt-url').value = fotoGeradaBase64;

    // Desliga os feeds da câmera para liberar o hardware do dispositivo
    streamGlobal.getTracks().forEach(track => track.stop());

    // Ajusta a interface visual de volta ao normal
    videoElement.style.display = "none";
    btnTirarFoto.style.display = "none";
    btnCamera.textContent = "📸 Ligar Câmera";

    alert("Foto capturada com sucesso do seu hardware!");
});