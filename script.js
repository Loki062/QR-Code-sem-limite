
const form = document.getElementById("qrForm");
const urlInput = document.getElementById("url");
const foregroundInput = document.getElementById("foreground");
const backgroundInput = document.getElementById("background");
const dotStyleInput = document.getElementById("dotStyle");
const qrSizeInput = document.getElementById("qrSize");
const sizeValue = document.getElementById("sizeValue");
const logoInput = document.getElementById("logoInput");
const removeLogoButton = document.getElementById("removeLogo");

const qrCanvas = document.getElementById("qrCanvas");
const qrPlaceholder = document.getElementById("qrPlaceholder");
const errorMessage = document.getElementById("errorMessage");

const downloadPng = document.getElementById("downloadPng");
const downloadSvg = document.getElementById("downloadSvg");
const copyUrlButton = document.getElementById("copyUrl");

let qrCode = null;
let currentUrl = "";
let logoData = null;
let hasGenerated = false;

function validateUrl(value) {
    try {
        const parsed = new URL(value);

        return (
            ["http:", "https:"].includes(parsed.protocol) &&
            parsed.hostname.includes(".") &&
            !parsed.hostname.startsWith(".") &&
            !parsed.hostname.endsWith(".")
        );
    } catch {
        return false;
    }
}

function showError(message) {
    errorMessage.textContent = message;
}

function clearError() {
    errorMessage.textContent = "";
}

function getOptions() {
    const size = Number(qrSizeInput.value);

    return {
        width: size,
        height: size,
        type: "canvas",
        data: currentUrl,
        margin: 12,

        qrOptions: {
            errorCorrectionLevel: "H"
        },

        dotsOptions: {
            color: foregroundInput.value,
            type: dotStyleInput.value
        },

        backgroundOptions: {
            color: backgroundInput.value
        },

        cornersSquareOptions: {
            color: foregroundInput.value,
            type: "extra-rounded"
        },

        cornersDotOptions: {
            color: foregroundInput.value,
            type: "dot"
        },

        image: logoData || undefined,

        imageOptions: {
            hideBackgroundDots: true,
            imageSize: 0.25,
            margin: 6,
            crossOrigin: "anonymous"
        }
    };
}

function renderQRCode() {
    if (!currentUrl) return;

    const options = getOptions();

    if (!qrCode) {
        qrCode = new QRCodeStyling(options);
        qrCode.append(qrCanvas);
    } else {
        qrCode.update(options);
    }

    qrCanvas.classList.remove("hidden");
    qrPlaceholder.classList.add("hidden");

    downloadPng.disabled = false;
    downloadSvg.disabled = false;
    copyUrlButton.disabled = false;

    hasGenerated = true;
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const url = urlInput.value.trim();

    if (!url) {
        showError("Digite um endereço para continuar.");
        return;
    }

    if (!validateUrl(url)) {
        showError("Informe uma URL válida, começando com https:// ou http://.");
        return;
    }

    if (logoInput.files.length > 0 && !logoData) {
        showError("Aguarde o carregamento do logotipo.");
        return;
    }

    clearError();

    currentUrl = new URL(url).href;

    try {
        renderQRCode();
    } catch (error) {
        console.error("Erro ao gerar QR Code:", error);
        showError("Não foi possível gerar o QR Code. Tente novamente.");
    }
});

// Atualização das configurações
[
    foregroundInput,
    backgroundInput,
    dotStyleInput,
    qrSizeInput
].forEach((element) => {
    element.addEventListener("input", () => {
        sizeValue.textContent = `${qrSizeInput.value} px`;

        if (hasGenerated) {
            renderQRCode();
        }
    });

    element.addEventListener("change", () => {
        if (hasGenerated) {
            renderQRCode();
        }
    });
});

// Carregamento do logotipo
logoInput.addEventListener("change", () => {
    const file = logoInput.files[0];

    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
        showError("Use uma imagem PNG, JPG ou WEBP.");
        logoInput.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        showError("O logotipo deve ter no máximo 2 MB.");
        logoInput.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {
        logoData = reader.result;
        clearError();

        removeLogoButton.classList.remove("hidden");

        if (hasGenerated) {
            renderQRCode();
        }
    };

    reader.onerror = () => {
        showError("Não foi possível carregar a imagem.");
    };

    reader.readAsDataURL(file);
});

// Remover logotipo
removeLogoButton.addEventListener("click", () => {
    logoData = null;
    logoInput.value = "";

    removeLogoButton.classList.add("hidden");

    if (hasGenerated) {
        renderQRCode();
    }
});

// Download PNG
downloadPng.addEventListener("click", () => {
    if (!qrCode) return;

    qrCode.download({
        name: "qrcode-forever",
        extension: "png"
    });
});

// Download SVG
downloadSvg.addEventListener("click", () => {
    if (!qrCode) return;

    qrCode.download({
        name: "qrcode-forever",
        extension: "svg"
    });
});

// Copiar endereço
copyUrlButton.addEventListener("click", async () => {
    if (!currentUrl) return;

    try {
        await navigator.clipboard.writeText(currentUrl);

        copyUrlButton.textContent = "✓ Endereço copiado!";

        setTimeout(() => {
            copyUrlButton.textContent = "Copiar endereço original";
        }, 2000);

    } catch (error) {
        showError("Não foi possível copiar. Verifique a permissão do navegador.");
    }
});
