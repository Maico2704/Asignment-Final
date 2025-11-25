// ================================================================
// GLOBAL CONFIG & DATA CONTROL
// ================================================================

const STORAGE_KEYS = {
  SERVICES: "storage_services",
  TESTIMONIALS: "storage_testimonials",
};

const initialServices = [
  {
    id: 1,
    title: "Nesciunt Mete",
    content: "Prawident amil minus qui consensusta non arms masses Eos amusantium mmas cilors",
    icon: "bi-briefcase"
  },
  {
    id: 2,
    title: "Eosle Commodi",
    content: "Ut autem aut mutent non a Sint sind sit facilis Hats sint, Libern corrupti neque eum",
    icon: "bi-card-checklist"
  },
  {
    id: 3,
    title: "Ledo Markt",
    content: "Ut excepturi vokątaniem nie. Quidem uge commequitur. Mouse aut qui id voluptas",
    icon: "bi-bar-chart"
  },
  {
    id: 4,
    title: "Asperiores Commodit",
    content: "Non-et tamporibus mus omnes sed dolor comquatie Canditane sedem es fuga",
    icon: "bi-binoculars"
  },
  {
    id: 5,
    title: "Velit Doloremque",
    content: "Durique et suscipit saepe. Esf maiores autem sur foolio ut aut insam corporis",
    icon: "bi-brightness-high"
  },
  {
    id: 6,
    title: "Dolori Architecto",
    content: "Hic molestianes quibusitam eos fugiat smim dolararoque aut neque non et debitis",
    icon: "bi-calendar-week"
  }
];

// Dữ liệu mẫu dùng ảnh thật từ thư mục pics
const initialTestimonials = [
  {
    id: 1,
    name: "Matt Brandon",
    job: "Freelancer",
    content: "Fugiat enim eram quae cillum dolore dolor amet nulla culpa multos export minim fugiat dolor enim duis veniam ipsum anim magna sunt elit fore quem dolore labore illum veniam.",
    image: "./pics/T1.jpg" //
  },
  {
    id: 2,
    name: "John Larson",
    job: "Entrepreneur",
    content: "Quis quorum aliqua sint quem legam fore sunt eram irure aliqua veniam tempor noster veniam sunt culpa nulla illum cillum fugiat legam esse veniam culpa fore nisi cillum quid.",
    image: "./pics/T2.jpg" //
  },
  {
    id: 3,
    name: "Saul Goodman",
    job: "CEO & Founder",
    content: "Proin iaculis purus consequat sem cure digni ssim donec porttitora entum suscipit rhoncus. Accusantium quam, ultricies eget id, aliquam eget nibh et. Maecen aliquam, risus at semper.",
    image: "./pics/T3.jpg" //
  },
  {
    id: 4,
    name: "Sara Wilsson",
    job: "Designer",
    content: "Export tempor illum tamen malis malis eram quae irure esse labore quem cillum quid cillum eram malis quorum velit fore eram velit sunt aliqua noster fugiat irure amet legam anim culpa.",
    image: "./pics/Te2.png" //
  },
  {
    id: 5,
    name: "Jena Karlis",
    job: "Store Owner",
    content: "Enim nisi quem export duis labore cillum quae magna enim sint quorum nulla quem veniam duis minim tempor labore quem eram duis noster aute amet eram fore quis sint minim.",
    image: "./pics/Te3.png" //
  }
];

// ================================================================
// UTILITIES CONTROL
// ================================================================

function getData(key, defaultData) {
  const data = localStorage.getItem(key);
  if (data) {
    return JSON.parse(data);
  }
  localStorage.setItem(key, JSON.stringify(defaultData));
  return defaultData;
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
  renderLandingPage();
}

function getNextId(data) {
  const maxId = data.reduce((max, item) => Math.max(max, item.id || 0), 0);
  return maxId + 1;
}

function truncateText(text, limit = 50) {
  if (typeof text !== "string" || text.length <= limit) return text;
  return text.substring(0, limit) + "...";
}

// ================================================================
// CORE ENGINE CONTROL
// ================================================================

class CMSSection {
  constructor(config) {
    this.key = config.key;
    this.initialData = config.initialData;
    this.formId = config.formId;
    this.tableId = config.tableId;
    this.renderRowHTML = config.renderRowHTML;
    this.getFormData = config.getFormData;
    this.fillForm = config.fillForm;

    this.editingId = null;

    this.form = document.getElementById(this.formId);
    this.tableBody = document.getElementById(this.tableId);

    if (this.form && this.tableBody) {
      this.submitBtn = this.form.querySelector('button[type="submit"]');
      this.init();
    }
  }

  init() {
    this.render();
    this.form.addEventListener("submit", (e) => this.handleSubmit(e));
  }

  getData() {
    return getData(this.key, this.initialData);
  }

  render() {
    const data = this.getData();
    this.tableBody.innerHTML = "";

    if (data.length === 0) {
      this.tableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No data defined.</td></tr>';
      return;
    }

    data.forEach((item, index) => {
      const row = this.tableBody.insertRow();
      row.className = "align-middle";
      row.innerHTML = this.renderRowHTML(item, index);
    });
  }

  handleSubmit(event) {
    event.preventDefault();
    const formData = this.getFormData();

    if (!formData.title && !formData.name) { 
        alert("Please fill in required fields."); return; 
    }

    let data = this.getData();

    if (this.editingId !== null) {
      data = data.map((item) =>
        item.id === this.editingId ? { id: item.id, ...formData } : item
      );
      this.editingId = null;
      this.submitBtn.textContent = "Submit";
    } else {
      const newId = getNextId(data);
      data.push({ id: newId, ...formData });
    }

    saveData(this.key, data);
    this.form.reset();
    this.render();
    alert("Data saved successfully!");
  }

  startEdit(id) {
    const data = this.getData();
    const item = data.find((i) => i.id === id);
    if (item) {
      this.fillForm(item);
      this.editingId = id;
      this.submitBtn.textContent = "Update Item";
      this.form.scrollIntoView({ behavior: "smooth" });
    }
  }

  deleteItem(id) {
    if (confirm("Are you sure you want to delete this item?")) {
      let data = this.getData();
      data = data.filter((i) => i.id !== id);
      saveData(this.key, data);
      this.render();
    }
  }
}

// ================================================================
// SERVICES CONTROL
// ================================================================

const servicesManager = new CMSSection({
  key: STORAGE_KEYS.SERVICES,
  initialData: initialServices,
  formId: "serviceForm",
  tableId: "servicesTableBody",

  getFormData: () => ({
    title: document.getElementById("serviceTitle").value.trim(),
    content: document.getElementById("serviceContent").value.trim(),
    icon: document.getElementById("serviceIcon").value.trim(),
  }),

  fillForm: (item) => {
    document.getElementById("serviceTitle").value = item.title;
    document.getElementById("serviceContent").value = item.content;
    document.getElementById("serviceIcon").value = item.icon || "";
  },

  renderRowHTML: (service, index) => `
      <td>${index + 1}</td>
      <td class="text-success fs-4 text-center">
        <i class="${service.icon || 'bi-question-circle'}"></i>
      </td>
      <td>${service.title}</td>
      <td>${truncateText(service.content, 50)}</td>
      <td>
        <div class="d-flex gap-2">
          <button class="btn btn-sm btn-warning" onclick="editService(${service.id})">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deleteService(${service.id})">Delete</button>
        </div>
      </td>
  `
});

window.editService = (id) => servicesManager.startEdit(id);
window.deleteService = (id) => servicesManager.deleteItem(id);


// ================================================================
// TESTIMONIALS CONTROL
// ================================================================

const testimonialsManager = new CMSSection({
  key: STORAGE_KEYS.TESTIMONIALS,
  initialData: initialTestimonials,
  formId: "testimonialForm",
  tableId: "testimonialsTableBody",

  getFormData: () => {
    const imgInput = document.getElementById("testimonialImage");
    return {
        name: document.getElementById("testimonialName").value.trim(),
        job: document.getElementById("testimonialJob").value.trim(),
        content: document.getElementById("testimonialContent").value.trim(),
        image: imgInput ? imgInput.value.trim() : "" 
    };
  },

  fillForm: (item) => {
    document.getElementById("testimonialName").value = item.name;
    document.getElementById("testimonialJob").value = item.job;
    document.getElementById("testimonialContent").value = item.content;
    const imgInput = document.getElementById("testimonialImage");
    if(imgInput) imgInput.value = item.image || "";
  },

  renderRowHTML: (t, index) => {
    const nameParts = t.name.trim().split(/\s+/);
    let firstName = nameParts[0] || "";
    let lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

    const imgDisplay = t.image 
        ? `<img src="${t.image}" class="rounded-circle me-2" style="width: 30px; height: 30px; object-fit: cover;">` 
        : '';

    return `
      <td>${index + 1}</td>
      <td>${imgDisplay} ${firstName}</td>
      <td>${lastName}</td>
      <td>${t.job}</td> 
      <td>
        <div class="d-flex gap-2">
          <button class="btn btn-sm btn-warning" onclick="editTestimonial(${t.id})">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deleteTestimonial(${t.id})">Delete</button>
        </div>
      </td>
    `;
  }
});

window.editTestimonial = (id) => testimonialsManager.startEdit(id);
window.deleteTestimonial = (id) => testimonialsManager.deleteItem(id);


// ================================================================
// LANDING PAGE RENDERER
// ================================================================

function renderLandingPage() {
  const servicesContainer = document.getElementById("landing-services-list");
  if (servicesContainer) {
    const services = getData(STORAGE_KEYS.SERVICES, initialServices);
    servicesContainer.innerHTML = services.map(s => `
      <div class="col-12 col-md-6 col-lg-4">
        <div class="service-box p-4 bg-white text-center shadow-sm h-100">
          <i class="${s.icon || 'bi-briefcase'} text-success fs-2 mb-3 d-block"></i>
          <h3 class="fs-4 fw-bold">${s.title}</h3>
          <p class="text-muted">${s.content}</p>
        </div>
      </div>
    `).join('');
  }

  const testimonialsContainer = document.getElementById("landing-testimonials-list");

  if (testimonialsContainer) {
    testimonialsContainer.className = "container"; 

    const testimonials = getData(STORAGE_KEYS.TESTIMONIALS, initialTestimonials);

    if (testimonials.length === 0) {
      testimonialsContainer.innerHTML = '<p class="text-center text-muted">No testimonials yet.</p>';
      return;
    }

    const slideCount = Math.ceil(testimonials.length / 3);
    let indicatorsHTML = '';
    for (let i = 0; i < slideCount; i++) {
      indicatorsHTML += `
        <button type="button" 
                data-bs-target="#testimonialCarousel" 
                data-bs-slide-to="${i}" 
                class="${i === 0 ? 'active' : ''}" 
                aria-current="${i === 0 ? 'true' : 'false'}" 
                aria-label="Slide ${i + 1}"></button>`;
    }

    let slidesHTML = "";
    
    for (let i = 0; i < testimonials.length; i += 3) {
      const chunk = testimonials.slice(i, i + 3);
      const isActive = i === 0 ? "active" : "";
      
      const cardsHTML = chunk.map(t => `
        <div class="col-lg-4 col-md-6 d-flex align-items-stretch">
          <div class="d-flex flex-column h-100 w-100">
            <div class="p-4 rounded position-relative flex-grow-1" style="background-color: #f1f3f5;">
               <i class="bi bi-quote fs-2 text-dark opacity-75 mb-1 d-block"></i>
               
               <p class="fst-italic mb-0 text-secondary" style="font-size: 0.95rem; line-height: 1.6;">
                  ${t.content}
                  <i class="bi bi-quote fs-5 text-dark opacity-50 ms-1"></i>
               </p>
               </div>

            <div class="text-start ps-4" style="margin-top: -40px; position: relative; z-index: 2;">
              <img src="${t.image || 'https://via.placeholder.com/150'}" 
                   class="rounded-circle mb-2 shadow-sm" 
                   alt="${t.name}" 
                   style="width: 80px; height: 80px; object-fit: cover; border: 5px solid #fff;"> 
                   <h5 class="fw-bold mb-0 text-dark" style="font-size: 1.1rem;">${t.name}</h5>
              <span class="text-muted small text-uppercase">${t.job}</span>
            </div>
          </div>
        </div>
      `).join('');

      slidesHTML += `
        <div class="carousel-item ${isActive}">
          <div class="row justify-content-center g-4 pb-4">
            ${cardsHTML}
          </div>
        </div>
      `;
    }

    testimonialsContainer.innerHTML = `
      <style>
        .custom-indicators {
            bottom: -60px !important;
            margin-bottom: 0 !important;
        }
        .custom-indicators button {
            width: 12px !important;
            height: 12px !important;
            border-radius: 50% !important;
            border: 2px solid #28a745 !important;
            background-color: transparent !important;
            opacity: 1 !important;
            margin: 0 6px !important;
            transition: all 0.3s ease;
        }
        .custom-indicators button.active {
            background-color: #28a745 !important;
        }
      </style>

      <div id="testimonialCarousel" class="carousel slide" data-bs-ride="carousel">
        <div class="carousel-inner" style="padding-bottom: 30px;">
          ${slidesHTML}
        </div>
        
        <div class="carousel-indicators custom-indicators">
          ${indicatorsHTML}
        </div>
        
        <button class="carousel-control-prev" type="button" data-bs-target="#testimonialCarousel" data-bs-slide="prev" style="width: 5%; margin-left: -5%; opacity: 0;">
          <span class="visually-hidden">Previous</span>
        </button>
        <button class="carousel-control-next" type="button" data-bs-target="#testimonialCarousel" data-bs-slide="next" style="width: 5%; margin-right: -5%; opacity: 0;">
          <span class="visually-hidden">Next</span>
        </button>
      </div>
    `;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderLandingPage();
  console.log("System Loaded.");
});

window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEYS.SERVICES || event.key === STORAGE_KEYS.TESTIMONIALS) {
    console.log("Detected change. Syncing...");
    renderLandingPage();
  }
});