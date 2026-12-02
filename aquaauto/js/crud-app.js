/**
 * Lógica Front-End e Gestão de Serviços
 * AquaAuto Detailing Lava-Jato
 */

const defaultMockData = [
  { id: 1, nome: 'Lavagem Simples / Expressa', categoria: 'Expressa', preco: 45.00, descricao: 'Lavagem externa técnica com shampoo neutro, secagem de microfibra e pretinho nos pneus.' },
  { id: 2, nome: 'Lavagem Completa com Cera', categoria: 'Detalhamento', preco: 95.00, descricao: 'Limpeza externa detalhada, aspiração interna completa e aplicação de cera cristalizadora.' },
  { id: 3, nome: 'Higienização Interna Profunda', categoria: 'Higienização', preco: 250.00, descricao: 'Limpeza de estofados, carpetes, teto e painéis com máquina extratora a quente.' },
  { id: 4, nome: 'Polimento Comercial & Cera', categoria: 'Detalhamento', preco: 320.00, descricao: 'Remoção de riscos superficiais, abrilhantamento e proteção de pintura por 6 meses.' },
  { id: 5, nome: 'Lavagem de Motor & Oxisanitização', categoria: 'Higienização', preco: 120.00, descricao: 'Limpeza técnica do cofre do motor com verniz protetor e eliminação de odores no ar.' }
];

let productsState = [];
const API_URL = 'api/produtos.php';

document.addEventListener('DOMContentLoaded', () => {
  const crudTableBody = document.getElementById('crudTableBody');
  if (crudTableBody) {
    loadAdminProducts();

    const btnNewProduct = document.getElementById('btnNewProduct');
    if (btnNewProduct) btnNewProduct.addEventListener('click', openAddModal);

    const btnCloseModal = document.getElementById('btnCloseModal');
    if (btnCloseModal) btnCloseModal.addEventListener('click', closeModal);

    const productForm = document.getElementById('productForm');
    if (productForm) productForm.addEventListener('submit', handleFormSubmit);
  }

  const catalogGrid = document.getElementById('productsGrid');
  if (catalogGrid) {
    loadPublicCatalog();
  }
});

async function loadAdminProducts() {
  const tableBody = document.getElementById('crudTableBody');
  if (!tableBody) return;

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Falha ao carregar dados');
    const result = await response.json();

    if (result.status === 'success' && Array.isArray(result.data)) {
      productsState = result.data;
    } else {
      throw new Error(result.message || 'Erro nos dados');
    }
  } catch (error) {
    const localSaved = localStorage.getItem('aqua_products');
    if (localSaved) {
      productsState = JSON.parse(localSaved);
    } else {
      productsState = [...defaultMockData];
      saveLocalState();
    }
  }
  renderAdminTable(productsState);
}

async function loadPublicCatalog() {
  const container = document.getElementById('productsGrid');
  if (!container) return;

  let items = [];
  try {
    const response = await fetch(API_URL);
    if (response.ok) {
      const result = await response.json();
      if (result.status === 'success' && Array.isArray(result.data)) {
        items = result.data;
      }
    }
  } catch (e) {
    // Fallback
  }

  if (items.length === 0) {
    const localSaved = localStorage.getItem('aqua_products');
    items = localSaved ? JSON.parse(localSaved) : [...defaultMockData];
  }

  renderPublicCards(items);

  const filterButtons = document.querySelectorAll('.filter-btn');
  filterButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterButtons.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');

      const category = e.target.getAttribute('data-category');
      if (category === 'todos') {
        renderPublicCards(items);
      } else {
        const filtered = items.filter(item => 
          (item.categoria && item.categoria.toLowerCase() === category.toLowerCase()) ||
          (item.category && item.category.toLowerCase() === category.toLowerCase())
        );
        renderPublicCards(filtered);
      }
    });
  });
}

function renderPublicCards(items) {
  const container = document.getElementById('productsGrid');
  if (!container) return;
  container.innerHTML = '';

  if (items.length === 0) {
    container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">Nenhum serviço disponível nesta categoria.</p>';
    return;
  }

  items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'product-card';
    const precoFormatted = typeof item.preco === 'number' 
      ? `R$ ${item.preco.toFixed(2).replace('.', ',')}` 
      : (item.priceBase || `R$ ${item.preco}`);

    card.innerHTML = `
      <h3>${escapeHtml(item.nome || item.title)}</h3>
      <p class="price">${precoFormatted}</p>
      <p>${escapeHtml(item.descricao || item.description || '')}</p>
      <a href="contato.html" class="btn btn-primary" style="margin-top: 15px;">Agendar Este Serviço</a>
    `;
    container.appendChild(card);
  });
}

function renderAdminTable(items) {
  const tableBody = document.getElementById('crudTableBody');
  if (!tableBody) return;
  tableBody.innerHTML = '';

  if (items.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; color: var(--text-muted);">Nenhum serviço cadastrado.</td></tr>';
    return;
  }

  items.forEach(item => {
    const tr = document.createElement('tr');
    const preco = parseFloat(item.preco || 0).toFixed(2).replace('.', ',');

    tr.innerHTML = `
      <td><strong>#${item.id}</strong></td>
      <td><strong>${escapeHtml(item.nome || item.title)}</strong></td>
      <td><span class="category-tag">${escapeHtml(item.categoria || item.category || 'Geral')}</span></td>
      <td class="price-text">R$ ${preco}</td>
      <td><small style="color: var(--text-muted);">${escapeHtml(item.descricao || item.description || '-')}</small></td>
      <td class="actions-cell">
        <button class="btn btn-warning" onclick="openEditModal(${item.id})">✏️ Editar</button>
        <button class="btn btn-danger" onclick="deleteProduct(${item.id})">🗑️ Excluir</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

async function handleFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('productId').value;
  const nome = document.getElementById('prodNome').value.trim();
  const categoria = document.getElementById('prodCategoria').value;
  const preco = parseFloat(document.getElementById('prodPreco').value);
  const descricao = document.getElementById('prodDescricao').value.trim();

  if (!nome || !categoria || isNaN(preco) || preco <= 0) {
    alert('Preencha os campos obrigatórios corretamente!');
    return;
  }

  const payload = { id, nome, categoria, preco, descricao };
  const isUpdate = !!id;

  try {
    const url = isUpdate ? `${API_URL}?action=update` : `${API_URL}?action=create`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (result.status === 'success') {
      alert(result.message);
      closeModal();
      loadAdminProducts();
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    if (isUpdate) {
      const idx = productsState.findIndex(p => p.id == id);
      if (idx !== -1) {
        productsState[idx] = { id: parseInt(id), nome, categoria, preco, descricao };
        alert('Serviço atualizado com sucesso!');
      }
    } else {
      const newId = productsState.length > 0 ? Math.max(...productsState.map(p => p.id)) + 1 : 1;
      productsState.unshift({ id: newId, nome, categoria, preco, descricao });
      alert('Serviço cadastrado com sucesso!');
    }
    saveLocalState();
    closeModal();
    renderAdminTable(productsState);
  }
}

async function deleteProduct(id) {
  const item = productsState.find(p => p.id == id);
  const confirmMsg = `Tem certeza que deseja excluir "${item ? item.nome : '#' + id}"?`;

  if (!confirm(confirmMsg)) return;

  try {
    const response = await fetch(API_URL, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });

    const result = await response.json();
    if (result.status === 'success') {
      alert(result.message);
      loadAdminProducts();
    } else {
      throw new Error(result.message);
    }
  } catch (error) {
    productsState = productsState.filter(p => p.id != id);
    saveLocalState();
    alert('Serviço excluído com sucesso!');
    renderAdminTable(productsState);
  }
}

function openAddModal() {
  document.getElementById('modalTitle').innerText = 'Cadastrar Novo Serviço';
  document.getElementById('productId').value = '';
  document.getElementById('productForm').reset();
  document.getElementById('productModal').classList.add('active');
}

function openEditModal(id) {
  const item = productsState.find(p => p.id == id);
  if (!item) return;

  document.getElementById('modalTitle').innerText = 'Editar Serviço';
  document.getElementById('productId').value = item.id;
  document.getElementById('prodNome').value = item.nome || item.title || '';
  document.getElementById('prodCategoria').value = (item.categoria || item.category || 'expressa').toLowerCase();
  document.getElementById('prodPreco').value = item.preco || 0;
  document.getElementById('prodDescricao').value = item.descricao || item.description || '';
  document.getElementById('productModal').classList.add('active');
}

function closeModal() {
  document.getElementById('productModal').classList.remove('active');
}

function saveLocalState() {
  localStorage.setItem('aqua_products', JSON.stringify(productsState));
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.innerText = text;
  return div.innerHTML;
}
