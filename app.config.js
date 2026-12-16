// Statik yapılandırma app.json'da. Burada yalnızca ortama göre değişen ayarlar var.
// EXPO_BASE_URL: web sürümü bir alt dizinde yayınlanacaksa (ör. GitHub Pages: /forma-app)
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...(config.experiments ?? {}),
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
