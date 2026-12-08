/* =========================================================
   CONFIGURAÇÃO DA LP – ELETRIC BRASIL (versão 1)
   Esta config vale SÓ para a versão 1 (as versões 2 e 3 usam shared/js/config.js).
   Campo vazio ("") aparece no site como PENDENTE (amarelo).
   ========================================================= */
window.MOVE_CONFIG = {
  // WhatsApp: 55 + DDD + número, só números. Ex.: "5511999999999"
  whatsapp: "5511914753659",

  // ID do Pixel da Meta (Facebook). Ex.: "123456789012345"
  pixelId: "2144963422794734",

  // Preço à vista (usado no evento de Lead do Pixel)
  precoAVista: 14200,

  // Mensagens que já vão escritas quando a pessoa abre o WhatsApp.
  // {cor} e {economia} são trocados automaticamente.
  mensagens: {
    padrao:    "Olá! Vi a Vespa Elétrica no site da Eletric Brasil e quero saber mais.",
    cor:       "Olá! Vi a Vespa Elétrica no site da Eletric Brasil e tenho interesse na cor {cor}. Pode me passar mais informações?",
    economia:  "Olá! Fiz a simulação no site da Eletric Brasil e vi que posso economizar cerca de {economia} por mês com a Vespa Elétrica. Quero saber mais!",
    pagamento: "Olá! Quero saber as condições de pagamento da Vespa Elétrica.",
    entrega:   "Olá! Quero saber se vocês entregam a Vespa Elétrica na minha cidade.",
    duvida:    "Olá! Tenho uma dúvida sobre a Vespa Elétrica:"
  },

  empresa: {
    nome: "Eletric Brasil",
    razaoSocial: "",
    cnpj: "",
    endereco: "Itu – SP"
  },

  // Cores disponíveis. fotos = fotos dessa cor (a 1ª é a principal); video = vídeo 360°.
  corInicial: "turquesa",
  cores: [
    { id: "azul", nome: "Azul", hex: "#2B3FC4", video: "assets/videos/azul.mp4",
      fotos: ["assets/fotos/cond/azul-lado.jpg?v=4", "assets/fotos/cond/azul-frente.jpg?v=4", "assets/fotos/cond/azul-traseira.jpg?v=4"] },
    { id: "turquesa", nome: "Turquesa", hex: "#1FA9A0", video: "assets/videos/turquesa.mp4",
      fotos: ["assets/fotos/cond/turquesa-34.jpg", "assets/fotos/cond/turquesa-lado.jpg", "assets/fotos/cond/turquesa-frente.jpg", "assets/fotos/cond/turquesa-traseira.jpg"] },
    { id: "preto", nome: "Preto", hex: "#17181A", video: "assets/videos/preto.mp4",
      fotos: ["assets/fotos/cond/preta-lado.jpg", "assets/fotos/cond/preta-frente.jpg", "assets/fotos/cond/preta-traseira.jpg"] },
    { id: "branco", nome: "Branco", hex: "#F3F2EC", video: "assets/videos/branco.mp4",
      fotos: ["assets/fotos/cond/branca-34.jpg", "assets/fotos/cond/branca-lado.jpg", "assets/fotos/cond/branca-frente.jpg", "assets/fotos/cond/branca-traseira.jpg"] }
  ],

  // Valores iniciais da calculadora de economia (a pessoa pode alterar na página)
  calculadora: {
    kmMes: 600,
    precoGasolina: 6.29,   // R$ por litro
    consumoGasolina: 35,   // km por litro (moto a gasolina de comparação)
    tarifaEnergia: 0.95,   // R$ por kWh
    consumoEletrica: 3.0   // kWh a cada 100 km (bateria 72 V x 25 Ah = 1,8 kWh ÷ 60 km)
  }
};
