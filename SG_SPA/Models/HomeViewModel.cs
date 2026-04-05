namespace SG_SPA.Models;

public class HomeViewModel
{
    /// <summary>
    /// Key: folder name (e.g. "obras"), Value: web-relative image paths sorted alphabetically.
    /// </summary>
    public Dictionary<string, List<string>> ServiceImages { get; set; } = new();

    public List<string> GetImages(string service) =>
        ServiceImages.TryGetValue(service, out var imgs) ? imgs : [];
}
