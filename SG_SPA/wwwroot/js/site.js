// SG Demoliciones - Site JavaScript

document.addEventListener('DOMContentLoaded', function () {

    // ── Navbar scroll effect ──────────────────────────────────────
    const mainNav = document.getElementById('mainNav');
    function handleNavScroll() {
        if (window.scrollY > 60) {
            mainNav.classList.add('scrolled');
        } else {
            mainNav.classList.remove('scrolled');
        }
    }
    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll();

    // ── Active nav link on scroll (highlight current section) ─────
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.sg-nav-link');
    const navbarHeight = mainNav ? mainNav.offsetHeight : 70;

    function highlightNavOnScroll() {
        let current = '';
        sections.forEach(function (section) {
            const sectionTop = section.offsetTop - navbarHeight - 10;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });
        navLinks.forEach(function (link) {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href === '#' + current) {
                link.classList.add('active');
            }
        });
    }
    window.addEventListener('scroll', highlightNavOnScroll, { passive: true });

    // ── Smooth scroll for all anchor links ────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            const offset = navbarHeight + 10;
            const top = target.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top: top, behavior: 'smooth' });

            // Close mobile navbar if open
            const navCollapse = document.getElementById('navMenu');
            if (navCollapse && navCollapse.classList.contains('show')) {
                const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
                if (bsCollapse) bsCollapse.hide();
            }
        });
    });

    // ── Contact form — envío AJAX al servidor (Gmail SMTP) ───────
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const btnEnviar = document.getElementById('btnEnviar');
            const btnText = document.getElementById('btnText');
            const btnSpinner = document.getElementById('btnSpinner');

            // Validación teléfono mínimo 8 caracteres
            const telefono = document.getElementById('Telefono').value.trim();
            if (telefono.length < 8) {
                showAlert('El teléfono debe tener al menos 8 caracteres.', 'danger');
                return;
            }

            // Deshabilitar botón + spinner
            btnEnviar.disabled = true;
            btnText.textContent = 'Enviando...';
            btnSpinner.classList.remove('d-none');

            try {
                const formData = new FormData(contactForm);
                const token = contactForm.querySelector('input[name="__RequestVerificationToken"]');

                const response = await fetch('/Home/Contact', {
                    method: 'POST',
                    headers: { 'RequestVerificationToken': token ? token.value : '' },
                    body: formData
                });

                const result = await response.json();

                if (result.success) {
                    showAlert(result.message, 'success');
                    contactForm.reset();
                } else {
                    showAlert(result.message, 'danger');
                }
            } catch (err) {
                showAlert('Error de conexión. Por favor intente nuevamente.', 'danger');
            } finally {
                btnEnviar.disabled = false;
                btnText.textContent = 'Enviar Mensaje';
                btnSpinner.classList.add('d-none');
            }
        });
    }

    function showAlert(message, type) {
        const alertBox = document.getElementById('contactAlert');
        alertBox.className = 'alert alert-' + type;
        alertBox.textContent = message;
        alertBox.classList.remove('d-none');
        alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // ── Carrusel Central ─────────────────────────────────────────
    const carruselCentralEl = document.getElementById('carruselCentral');
    if (carruselCentralEl) {
        const bsCentral = bootstrap.Carousel.getInstance(carruselCentralEl) ||
                          new bootstrap.Carousel(carruselCentralEl);

        carruselCentralEl.addEventListener('slide.bs.carousel', function (e) {
            carruselCentralEl.querySelectorAll('video').forEach(function (v) { v.pause(); });

            var items = carruselCentralEl.querySelectorAll('.carousel-item');
            var nextItem = items[e.to];
            if (nextItem) {
                var lazyImg = nextItem.querySelector('img.sg-lazy[data-src]');
                if (lazyImg) {
                    lazyImg.src = lazyImg.getAttribute('data-src');
                    lazyImg.removeAttribute('data-src');
                    lazyImg.classList.remove('sg-lazy');
                }
                var lazyVideo = nextItem.querySelector('video.sg-lazy[data-src]');
                if (lazyVideo) {
                    lazyVideo.src = lazyVideo.getAttribute('data-src');
                    lazyVideo.removeAttribute('data-src');
                    lazyVideo.classList.remove('sg-lazy');
                    lazyVideo.load();
                }
            }
        });

        carruselCentralEl.addEventListener('slid.bs.carousel', function () {
            var activeItem = carruselCentralEl.querySelector('.carousel-item.active');
            var video = activeItem ? activeItem.querySelector('video') : null;
            if (video) {
                bsCentral.pause();
                video.addEventListener('ended', function () {
                    bsCentral.next();
                    bsCentral.cycle();
                }, { once: true });
            }
        });
    }

    // ── Lightbox: abrir imagen del carrusel en modal ──────────────
    const lightboxModal = document.getElementById('sgLightboxModal');
    const lightboxImg = document.getElementById('sgLightboxImg');
    if (lightboxModal && lightboxImg) {
        const bsLightbox = new bootstrap.Modal(lightboxModal, { backdrop: true, keyboard: true });
        document.addEventListener('click', function (e) {
            const img = e.target.closest('.sg-carousel-img');
            if (!img) return;
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            bsLightbox.show();
        });
    }

    // ── Modal de detalle de servicio ─────────────────────────────
    const serviceDetailModal = document.getElementById('serviceDetailModal');
    if (serviceDetailModal) {
        document.querySelectorAll('.sg-btn-ver-mas').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var serviceKey = this.dataset.detail;
                var images = [];
                try { images = JSON.parse(this.dataset.images || '[]'); } catch (e) { }

                // Poblar texto
                var textSource = document.getElementById('detail-' + serviceKey);
                var textCol = document.getElementById('svcModalText');
                textCol.innerHTML = textSource ? textSource.innerHTML : '';

                // Construir carrusel
                var carouselCol = document.getElementById('svcModalCarousel');
                carouselCol.innerHTML = buildServiceCarousel(images, serviceKey);

                var carouselEl = carouselCol.querySelector('.carousel');
                if (carouselEl) {
                    new bootstrap.Carousel(carouselEl, { ride: true, interval: 4000 });

                    // Cargar imagen/video cuando cambia el slide (lazy loading)
                    carouselEl.addEventListener('slide.bs.carousel', function (e) {
                        // Pausar videos al cambiar slide
                        carouselEl.querySelectorAll('video').forEach(function (v) { v.pause(); });

                        // Cargar el recurso del próximo slide si aún no se cargó
                        var items = carouselEl.querySelectorAll('.carousel-item');
                        var nextItem = items[e.to];
                        if (nextItem) {
                            // Lazy load imagen
                            var lazyImg = nextItem.querySelector('img.sg-lazy[data-src]');
                            if (lazyImg) {
                                lazyImg.src = lazyImg.getAttribute('data-src');
                                lazyImg.removeAttribute('data-src');
                                lazyImg.classList.remove('sg-lazy');
                            }
                            // Lazy load video
                            var lazyVideo = nextItem.querySelector('video.sg-lazy[data-src]');
                            if (lazyVideo) {
                                lazyVideo.src = lazyVideo.getAttribute('data-src');
                                lazyVideo.removeAttribute('data-src');
                                lazyVideo.classList.remove('sg-lazy');
                                lazyVideo.load();
                            }
                        }
                    });
                }

                var bsModal = bootstrap.Modal.getInstance(serviceDetailModal) || new bootstrap.Modal(serviceDetailModal);
                bsModal.show();
            });
        });

        serviceDetailModal.addEventListener('hidden.bs.modal', function () {
            document.getElementById('svcModalCarousel').innerHTML = '';
            document.getElementById('svcModalText').innerHTML = '';
        });
    }

    function buildServiceCarousel(images, key) {
        if (!images || images.length === 0) {
            return '<div class="sg-svc-modal-no-img"><p>Sin imágenes disponibles.</p></div>';
        }
        var id = 'carouselSvc-' + key;

        var indicators = images.map(function (_, i) {
            return '<button type="button" data-bs-target="#' + id + '" data-bs-slide-to="' + i + '"' +
                (i === 0 ? ' class="active"' : '') + '></button>';
        }).join('');

        var items = images.map(function (src, i) {
            var isVideo = src.toLowerCase().endsWith('.mp4');
            var media;

            if (isVideo) {
                if (i === 0) {
                    // Primer video: carga inmediata
                    media = '<video src="' + src + '" class="d-block w-100 sg-svc-modal-img" controls playsinline preload="metadata"></video>';
                } else {
                    // Resto de videos: lazy load
                    media = '<video class="d-block w-100 sg-svc-modal-img sg-lazy" controls playsinline preload="none" data-src="' + src + '"></video>';
                }
            } else {
                if (i === 0) {
                    // Primera imagen: carga inmediata
                    media = '<img src="' + src + '" class="d-block w-100 sg-carousel-img sg-svc-modal-img" alt="Imagen 1" />';
                } else {
                    // Resto de imágenes: lazy load
                    media = '<img data-src="' + src + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" class="d-block w-100 sg-carousel-img sg-svc-modal-img sg-lazy" alt="Imagen ' + (i + 1) + '" loading="lazy" />';
                }
            }

            return '<div class="carousel-item' + (i === 0 ? ' active' : '') + '">' + media + '</div>';
        }).join('');

        return '<div id="' + id + '" class="carousel slide sg-carousel" data-bs-ride="carousel">' +
            '<div class="carousel-indicators">' + indicators + '</div>' +
            '<div class="carousel-inner">' + items + '</div>' +
            '<button class="carousel-control-prev" type="button" data-bs-target="#' + id + '" data-bs-slide="prev">' +
            '<span class="carousel-control-prev-icon"></span></button>' +
            '<button class="carousel-control-next" type="button" data-bs-target="#' + id + '" data-bs-slide="next">' +
            '<span class="carousel-control-next-icon"></span></button>' +
            '</div>';
    }

    // ── Animate sections on scroll (fade-in) ─────────────────────
    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('sg-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.sg-nosotros-card, .sg-svc-card, .sg-contact-form').forEach(function (el) {
        el.classList.add('sg-fade-in');
        observer.observe(el);
    });
});