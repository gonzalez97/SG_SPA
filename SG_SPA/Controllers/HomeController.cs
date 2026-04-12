using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.AspNetCore.Mvc;
using MimeKit;
using SG_SPA.Models;
using System.Diagnostics;

namespace SG_SPA.Controllers
{
    public class HomeController : Controller
    {
        private static readonly HashSet<string> ImageExtensions =
            new(StringComparer.OrdinalIgnoreCase) { ".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".mp4" };

        private readonly IConfiguration _config;
        private readonly ILogger<HomeController> _logger;
        private readonly IWebHostEnvironment _env;

        public HomeController(IConfiguration config, ILogger<HomeController> logger, IWebHostEnvironment env)
        {
            _config = config;
            _logger = logger;
            _env = env;
        }

        public IActionResult Index()
        {
            var model = new HomeViewModel();
            var baseDir = Path.Combine(_env.WebRootPath, "img", "trabajos");

            if (Directory.Exists(baseDir))
            {
                foreach (var dir in Directory.GetDirectories(baseDir))
                {
                    var service = Path.GetFileName(dir);
                    var images = Directory.GetFiles(dir)
                        .Where(f => ImageExtensions.Contains(Path.GetExtension(f)))
                        .OrderBy(f => f)
                        .Select(f => $"/img/trabajos/{service}/{Path.GetFileName(f)}")
                        .ToList();

                    if (images.Count > 0)
                        model.ServiceImages[service] = images;
                }
            }

            return View(model);
        }

        public IActionResult Privacy()
        {
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Contact([FromForm] ContactViewModel model)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage);
                return Json(new { success = false, message = string.Join(" ", errors) });
            }

            try
            {
                var smtp = _config.GetSection("EmailSettings");
                string smtpServer   = smtp["SmtpServer"]    ?? "smtp.gmail.com";
                int    smtpPort     = int.Parse(smtp["SmtpPort"] ?? "587");
                string username     = smtp["SmtpUsername"]  ?? "";
                string password     = smtp["SmtpPassword"]  ?? "";
                string recipient    = smtp["RecipientEmail"] ?? "m.gonzalez.97@outlook.com";
                string senderName   = smtp["SenderName"]    ?? "SG Demoliciones Web";

                var message = new MimeMessage();
                message.From.Add(new MailboxAddress(senderName, username));
                message.To.Add(new MailboxAddress("", recipient));
                message.ReplyTo.Add(new MailboxAddress(model.NombreCompleto, model.Email));
                message.Subject = $"Contacto Web - {model.NombreCompleto}";
                message.Body = new TextPart("plain")
                {
                    Text = $"Nuevo mensaje de contacto desde el sitio web:\n\n" +
                           $"Nombre:   {model.NombreCompleto}\n" +
                           $"Email:    {model.Email}\n" +
                           $"Teléfono: {model.Telefono}\n\n" +
                           $"Comentario:\n{model.Comentario}"
                };

                using var client = new SmtpClient();
                client.ServerCertificateValidationCallback = (s, c, h, e) => true;
                await client.ConnectAsync(smtpServer, smtpPort, SecureSocketOptions.SslOnConnect);
                await client.AuthenticateAsync(username, password);
                await client.SendAsync(message);
                await client.DisconnectAsync(true);

                return Json(new { success = true, message = "¡Mensaje enviado correctamente! Nos pondremos en contacto pronto." });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al enviar correo de contacto.");
                return Json(new { success = false, message = "Ocurrió un error al enviar el mensaje. Por favor intente más tarde." });
            }
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult Error()
        {
            return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
        }
    }
}
