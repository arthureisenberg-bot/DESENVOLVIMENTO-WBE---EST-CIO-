// Lógica Principal de Interface e Formulários
document.addEventListener('DOMContentLoaded', () => {
  // Menu Mobile
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      const navLinks = navMenu.querySelector('.nav-links');
      navLinks.classList.toggle('show');
    });
  }

  // Calculadora de Orçamento e Validação em contato.html
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const serviceSelect = document.getElementById('serviceSelect');
    const vehicleSize = document.getElementById('vehicleSize');

    if (serviceSelect && vehicleSize) {
      serviceSelect.addEventListener('change', updatePriceEstimate);
      vehicleSize.addEventListener('change', updatePriceEstimate);
    }

    contactForm.addEventListener('submit', handleFormSubmit);
  }
});

function updatePriceEstimate() {
  const serviceSelect = document.getElementById('serviceSelect');
  const vehicleSize = document.getElementById('vehicleSize');
  const estimateBox = document.getElementById('priceEstimateBox');
  const estimateVal = document.getElementById('estimatedPriceVal');

  const selectedOpt = serviceSelect.options[serviceSelect.selectedIndex];
  const basePrice = parseFloat(selectedOpt ? selectedOpt.getAttribute('data-price') : 0);
  const sizeVal = vehicleSize.value;

  if (basePrice > 0 && sizeVal) {
    let multiplier = 1.0;
    if (sizeVal === 'sedan') multiplier = 1.15;
    if (sizeVal === 'suv') multiplier = 1.30;

    const finalPrice = basePrice * multiplier;
    estimateVal.innerText = `R$ ${finalPrice.toFixed(2).replace('.', ',')}`;
    estimateBox.style.display = 'block';
  } else {
    estimateBox.style.display = 'none';
  }
}

function handleFormSubmit(event) {
  event.preventDefault();

  let isValid = true;
  const fullName = document.getElementById('fullName');
  const email = document.getElementById('email');
  const phone = document.getElementById('phone');
  const plate = document.getElementById('licensePlate');
  const vehicleSize = document.getElementById('vehicleSize');
  const service = document.getElementById('serviceSelect');
  const date = document.getElementById('appointmentDate');
  const feedback = document.getElementById('formFeedback');

  if (!fullName.value.trim() || fullName.value.trim().length < 3) {
    setError(fullName);
    isValid = false;
  } else {
    clearError(fullName);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.value.trim())) {
    setError(email);
    isValid = false;
  } else {
    clearError(email);
  }

  const phoneDigits = phone.value.replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 11) {
    setError(phone);
    isValid = false;
  } else {
    clearError(phone);
  }

  const plateRegex = /^[A-Z]{3}[A-Z0-9]{2}$/i;
  if (!plateRegex.test(plate.value.trim())) {
    setError(plate);
    isValid = false;
  } else {
    clearError(plate);
  }

  if (!vehicleSize.value) {
    setError(vehicleSize);
    isValid = false;
  } else {
    clearError(vehicleSize);
  }

  if (!service.value) {
    setError(service);
    isValid = false;
  } else {
    clearError(service);
  }

  const selectedDate = new Date(date.value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!date.value || selectedDate < today) {
    setError(date);
    isValid = false;
  } else {
    clearError(date);
  }

  if (isValid) {
    const bookingData = {
      name: fullName.value.trim(),
      email: email.value.trim(),
      phone: phone.value.trim(),
      plate: plate.value.trim().toUpperCase(),
      size: vehicleSize.value,
      service: service.value,
      date: date.value
    };

    localStorage.setItem('lastBooking', JSON.stringify(bookingData));

    feedback.className = 'feedback-msg success';
    feedback.innerText = `✅ Agendamento realizado com sucesso para o veículo placa ${bookingData.plate} no dia ${bookingData.date}!`;
    contactForm.reset();
    document.getElementById('priceEstimateBox').style.display = 'none';
  }
}

function setError(element) {
  element.parentElement.classList.add('invalid');
}

function clearError(element) {
  element.parentElement.classList.remove('invalid');
}
