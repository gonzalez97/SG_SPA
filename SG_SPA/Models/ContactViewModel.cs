using System.ComponentModel.DataAnnotations;

namespace SG_SPA.Models
{
    public class ContactViewModel
    {
        [Required(ErrorMessage = "El nombre completo es obligatorio.")]
        [Display(Name = "Nombre Completo")]
        public string NombreCompleto { get; set; } = string.Empty;

        [Required(ErrorMessage = "El correo electrónico es obligatorio.")]
        [EmailAddress(ErrorMessage = "Ingrese un correo electrónico válido.")]
        [Display(Name = "Correo Electrónico")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "El teléfono es obligatorio.")]
        [MinLength(8, ErrorMessage = "El teléfono debe tener al menos 8 caracteres.")]
        [Display(Name = "Teléfono")]
        public string Telefono { get; set; } = string.Empty;

        [Required(ErrorMessage = "El comentario es obligatorio.")]
        [Display(Name = "Comentario")]
        public string Comentario { get; set; } = string.Empty;
    }
}
