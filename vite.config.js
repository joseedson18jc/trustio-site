import { resolve } from "node:path";
import { defineConfig } from "vite";

// O deploy oficial é estático a partir da raiz (GitHub Pages), sem etapa de build.
// Esta configuração existe apenas para `npm run build:static`, usada em validações locais.
// publicDir: false — todos os arquivos públicos já vivem na raiz do repositório.
export default defineConfig({
  publicDir: false,
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        empresas: resolve(import.meta.dirname, "empresas.html"),
        agentio: resolve(import.meta.dirname, "agentio.html"),
        home: resolve(import.meta.dirname, "index.html"),
        modelos: resolve(import.meta.dirname, "modelos.html"),
        manifesto: resolve(import.meta.dirname, "manifesto.html"),
        privacidade: resolve(import.meta.dirname, "privacidade.html"),
        seats: resolve(import.meta.dirname, "seats.html"),
        fundador: resolve(import.meta.dirname, "fundador.html"),
        afiliados: resolve(import.meta.dirname, "afiliados.html"),
        juridico: resolve(import.meta.dirname, "juridico/index.html"),
        voice: resolve(import.meta.dirname, "voice.html"),
        iaSemCensura: resolve(import.meta.dirname, "ia-sem-censura.html"),
        planos: resolve(import.meta.dirname, "planos.html"),
        planosTeste: resolve(import.meta.dirname, "planos-teste.html"),
        obrigado: resolve(import.meta.dirname, "obrigado.html"),
        descadastro: resolve(import.meta.dirname, "descadastro.html"),
        espera: resolve(import.meta.dirname, "espera.html"),
        console: resolve(import.meta.dirname, "console/index.html"),
        cadastro: resolve(import.meta.dirname, "cadastro.html"),
        entrar: resolve(import.meta.dirname, "entrar.html"),
        app: resolve(import.meta.dirname, "app/index.html"),
        crm: resolve(import.meta.dirname, "crm/index.html"),
        crmProspeccao: resolve(import.meta.dirname, "crm/prospeccao.html"),
        crmNegocios: resolve(import.meta.dirname, "crm/negocios.html"),
        admin: resolve(import.meta.dirname, "admin/index.html"),
        notFound: resolve(import.meta.dirname, "404.html"),
        provaCandidatos: resolve(import.meta.dirname, "test-to-candidates/index.html"),
        academy: resolve(import.meta.dirname, "academy/index.html"),
        academyIaPrivada: resolve(import.meta.dirname, "academy/ia-privada.html"),
        academyEscritorios: resolve(import.meta.dirname, "academy/escritorios.html"),
        academyCertificado: resolve(import.meta.dirname, "academy/certificado.html"),
        academyEbooks: resolve(import.meta.dirname, "academy/ebooks.html"),
        academyAssinatura: resolve(import.meta.dirname, "academy/assinatura.html"),
        academyEmpresas: resolve(import.meta.dirname, "academy/empresas.html"),
        academyAviso: resolve(import.meta.dirname, "academy/aviso.html"),
        enEmpresas: resolve(import.meta.dirname, "en/empresas.html"),
        enAgentio: resolve(import.meta.dirname, "en/agentio.html"),
        enHome: resolve(import.meta.dirname, "en/index.html"),
        enModelos: resolve(import.meta.dirname, "en/modelos.html"),
        enManifesto: resolve(import.meta.dirname, "en/manifesto.html"),
        enPrivacidade: resolve(import.meta.dirname, "en/privacidade.html"),
        enSeats: resolve(import.meta.dirname, "en/seats.html"),
        enFundador: resolve(import.meta.dirname, "en/fundador.html"),
        enJuridico: resolve(import.meta.dirname, "en/juridico/index.html"),
        enVoice: resolve(import.meta.dirname, "en/voice.html"),
        enPlanos: resolve(import.meta.dirname, "en/planos.html"),
        enObrigado: resolve(import.meta.dirname, "en/obrigado.html"),
        enEspera: resolve(import.meta.dirname, "en/espera.html"),
        enConsole: resolve(import.meta.dirname, "en/console/index.html"),
        enCadastro: resolve(import.meta.dirname, "en/cadastro.html"),
        enEntrar: resolve(import.meta.dirname, "en/entrar.html"),
        enApp: resolve(import.meta.dirname, "en/app/index.html"),
        enNotFound: resolve(import.meta.dirname, "en/404.html")
      }
    }
  }
});
