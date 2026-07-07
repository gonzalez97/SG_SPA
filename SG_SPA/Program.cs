
using Microsoft.AspNetCore.DataProtection;

var builder = WebApplication.CreateBuilder(args);


builder.Services.AddControllersWithViews();

builder.Services.AddDataProtection()
    .PersistKeysToFileSystem(new System.IO.DirectoryInfo(
        Path.Combine(builder.Environment.ContentRootPath, "keys")));

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler(exceptionHandlerApp =>
    {
        exceptionHandlerApp.Run(async context =>
        {
            var feature = context.Features.Get<Microsoft.AspNetCore.Diagnostics.IExceptionHandlerPathFeature>();
            var logger = context.RequestServices.GetRequiredService<ILogger<Program>>();
            logger.LogError(feature?.Error, "Unhandled exception at {Path}", feature?.Path);
            context.Response.Redirect("/Home/Error");
        });
    });
    app.UseHsts();
}

var provider = new Microsoft.AspNetCore.StaticFiles.FileExtensionContentTypeProvider();
provider.Mappings[".mp4"] = "video/mp4";
provider.Mappings[".webm"] = "video/webm";
provider.Mappings[".ogg"] = "video/ogg";
provider.Mappings[".jpeg"] = "image/jpeg";
provider.Mappings[".jpg"] = "image/jpeg";
provider.Mappings[".png"] = "image/png";
provider.Mappings[".webp"] = "image/webp";

app.UseStaticFiles(new StaticFileOptions
{
    ContentTypeProvider = provider
});

app.UseHttpsRedirection();
app.UseRouting();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.MapGet("/scripts/app", async context =>
{
    var env = context.RequestServices.GetRequiredService<IWebHostEnvironment>();
    var path = Path.Combine(env.WebRootPath, "js", "site.js");
    if (!File.Exists(path)) { context.Response.StatusCode = 404; return; }
    context.Response.ContentType = "application/javascript; charset=utf-8";
    context.Response.Headers["Cache-Control"] = "public, max-age=3600";
    await context.Response.SendFileAsync(path);
});

app.MapGet("/sitemap.xml", async context =>
{
    var urls = new[]
    {
        "https://sgdemolicionyasbesto.cl/",
    };

    var sb = new System.Text.StringBuilder();
    sb.AppendLine("<?xml version=\"1.0\" encoding=\"UTF-8\"?>");
    sb.AppendLine("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">");
    foreach (var url in urls)
    {
        sb.AppendLine("<url>");
        sb.AppendLine($"<loc>{url}</loc>");
        sb.AppendLine("<changefreq>monthly</changefreq>");
        sb.AppendLine("<priority>1.0</priority>");
        sb.AppendLine("</url>");
    }
    sb.AppendLine("</urlset>");

    context.Response.ContentType = "application/xml";
    await context.Response.WriteAsync(sb.ToString());
});


app.Run();