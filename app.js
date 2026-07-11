/**
 * THE DECODE LEDGER - CORE LOGIC
 * Pure ES6 Javascript implementation for state management, filtering, and validation.
 */

// Initial Rare Books and Manuscripts Dataset (Archive State)
let archiveData = [
    {
        id: "folio-001",
        title: "Meditations",
        author: "Marcus Aurelius",
        category: "Philosophy",
        year: 180,
        shelf: "Shelf B-12",
        status: "Available",
        description: "A series of personal writings by the Roman Emperor Marcus Aurelius, documenting private notes to himself and Stoic philosophical guides.",
        dateAdded: "2026-01-14"
    },
    {
        id: "folio-002",
        title: "Nicomachean Ethics",
        author: "Aristotle",
        category: "Philosophy",
        year: -350, // BC represented as negative
        shelf: "Shelf B-15",
        status: "Restoration",
        description: "Aristotle's primary philosophical treaty on ethics, focusing on virtue, happiness, and the nature of moral character. Currently undergoing parchment de-acidification.",
        dateAdded: "2026-02-18"
    },
    {
        id: "folio-003",
        title: "Philosophiae Naturalis Principia Mathematica",
        author: "Sir Isaac Newton",
        category: "Science",
        year: 1687,
        shelf: "Shelf A-01",
        status: "Available",
        description: "Newton's masterwork detailing laws of motion and universal gravitation. Original latin text print in excellent binding state.",
        dateAdded: "2026-03-02"
    },
    {
        id: "folio-004",
        title: "Dialogue Concerning the Two Chief World Systems",
        author: "Galileo Galilei",
        category: "Science",
        year: 1632,
        shelf: "Shelf A-09",
        status: "Borrowed",
        description: "Galileo's influential text comparing Copernican heliocentrism with Ptolemaic geocentrism. Currently loaned to the Royal Astronomical Society.",
        dateAdded: "2026-04-11"
    },
    {
        id: "folio-005",
        title: "The Iliad",
        author: "Homer",
        category: "Literature",
        year: -800,
        shelf: "Shelf D-04",
        status: "Available",
        description: "Ancient Greek epic poem attributed to Homer, set during the Trojan War. Premium leather-bound manuscript containing original annotation commentary.",
        dateAdded: "2026-05-20"
    },
    {
        id: "folio-006",
        title: "The Divine Comedy",
        author: "Dante Alighieri",
        category: "Literature",
        year: 1320,
        shelf: "Shelf D-11",
        status: "Available",
        description: "Dante's masterpiece detailing his vision of the afterlife. Features hand-drawn woodcut illustrations on fine vellum.",
        dateAdded: "2026-06-02"
    },
    {
        id: "folio-007",
        title: "The Histories",
        author: "Herodotus",
        category: "History",
        year: -440,
        shelf: "Shelf C-02",
        status: "Borrowed",
        description: "The founding text of Western history, detailing the origins of the Greco-Persian Wars. Loaned out for research at Oxford Faculty of Classics.",
        dateAdded: "2026-06-18"
    },
    {
        id: "folio-008",
        title: "Geographia",
        author: "Claudius Ptolemy",
        category: "History",
        year: 150,
        shelf: "Shelf C-08",
        status: "Restoration",
        description: "Ptolemy's geographical directory mapping the known Roman world. Map folios currently undergoing binding stabilization.",
        dateAdded: "2026-07-01"
    }
];

// Currently selected book ID for details modal
let selectedBookId = null;

// DOM Elements cache
const DOM = {
    booksGrid: document.getElementById('booksGrid'),
    resultsCounter: document.getElementById('resultsCounter'),
    noResults: document.getElementById('noResults'),
    searchBar: document.getElementById('searchBar'),
    sortBy: document.getElementById('sortBy'),
    resetFilters: document.getElementById('resetFilters'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    navigationBar: document.getElementById('navigationBar'),
    
    // Stats elements
    statTotal: document.getElementById('statTotal'),
    statAvailable: document.getElementById('statAvailable'),
    statBorrowed: document.getElementById('statBorrowed'),
    statRestoration: document.getElementById('statRestoration'),
    
    // Add manuscript modal elements
    addBookBtn: document.getElementById('addBookBtn'),
    addBookModal: document.getElementById('addBookModal'),
    closeAddModal: document.getElementById('closeAddModal'),
    cancelAddModal: document.getElementById('cancelAddModal'),
    addBookForm: document.getElementById('addBookForm'),
    
    // Details modal elements
    detailModal: document.getElementById('detailModal'),
    closeDetailModal: document.getElementById('closeDetailModal'),
    detailCategory: document.getElementById('detailCategory'),
    detailTitle: document.getElementById('detailTitle'),
    detailAuthor: document.getElementById('detailAuthor'),
    detailStatusBadge: document.getElementById('detailStatusBadge'),
    detailYear: document.getElementById('detailYear'),
    detailShelf: document.getElementById('detailShelf'),
    detailRecordDate: document.getElementById('detailRecordDate'),
    detailDesc: document.getElementById('detailDesc'),
    deleteRecordBtn: document.getElementById('deleteRecordBtn'),
    toggleLoanBtn: document.getElementById('toggleLoanBtn'),
    
    // Developer log modal
    devNotesBtn: document.getElementById('devNotesBtn'),
    devNotesModal: document.getElementById('devNotesModal'),
    closeDevNotesModal: document.getElementById('closeDevNotesModal'),
    closeDevNotesBtn: document.getElementById('closeDevNotesBtn')
};

// Start Up Orchestrator
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

// App Initialization
function initApp() {
    updateStatistics();
    renderCatalog();
    setupEventListeners();
}

// Update Statistics Counters
function updateStatistics() {
    const total = archiveData.length;
    const available = archiveData.filter(b => b.status === 'Available').length;
    const borrowed = archiveData.filter(b => b.status === 'Borrowed').length;
    const restoration = archiveData.filter(b => b.status === 'Restoration').length;

    DOM.statTotal.textContent = total;
    DOM.statAvailable.textContent = available;
    DOM.statBorrowed.textContent = borrowed;
    DOM.statRestoration.textContent = restoration;
}

// Convert negative years to BC notation
function formatEraYear(year) {
    if (year < 0) {
        return `${Math.abs(year)} BC`;
    }
    return `${year} AD`;
}

// Render dynamic catalog items
function renderCatalog() {
    // Get filter options
    const searchVal = DOM.searchBar.value.trim().toLowerCase();
    const activeCategoryEl = document.querySelector('input[name="category"]:checked');
    const activeCategory = activeCategoryEl ? activeCategoryEl.value : 'all';
    
    const activeStatusCheckboxList = document.querySelectorAll('input[name="status"]:checked');
    const activeStatuses = Array.from(activeStatusCheckboxList).map(cb => cb.value);

    const sortOrder = DOM.sortBy.value;

    // Perform filter
    let filtered = archiveData.filter(book => {
        // Search filter (Title, Author, or Shelf)
        const titleMatch = (book.title || '').toLowerCase().includes(searchVal);
        const authorMatch = (book.author || '').toLowerCase().includes(searchVal);
        const shelfMatch = (book.shelf || '').toLowerCase().includes(searchVal);
        const matchesSearch = titleMatch || authorMatch || shelfMatch;
        
        // Category filter
        const matchesCategory = (activeCategory === 'all') || (book.category === activeCategory);
        
        // Status filter
        const matchesStatus = activeStatuses.includes(book.status);

        return matchesSearch && matchesCategory && matchesStatus;
    });

    // Perform sorting
    filtered.sort((a, b) => {
        if (sortOrder === 'title-asc') {
            return a.title.localeCompare(b.title);
        } else if (sortOrder === 'title-desc') {
            return b.title.localeCompare(a.title);
        } else if (sortOrder === 'author') {
            return a.author.localeCompare(b.author);
        } else if (sortOrder === 'year-asc') {
            return a.year - b.year;
        } else if (sortOrder === 'year-desc') {
            return b.year - a.year;
        }
        return 0;
    });

    // Update Counter text
    DOM.resultsCounter.textContent = `Showing ${filtered.length} manuscript${filtered.length === 1 ? '' : 's'}`;

    // Clear grid
    DOM.booksGrid.innerHTML = '';

    if (filtered.length === 0) {
        DOM.noResults.style.display = 'block';
        DOM.booksGrid.style.display = 'none';
    } else {
        DOM.noResults.style.display = 'none';
        DOM.booksGrid.style.display = 'grid';

        filtered.forEach(book => {
            const card = document.createElement('div');
            card.className = 'book-card';
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');
            card.setAttribute('aria-label', `View details for ${book.title} by ${book.author}`);
            
            // Map status badges styling
            let statusText = "Available";
            let statusClass = "available";
            if (book.status === 'Borrowed') {
                statusText = "On Loan";
                statusClass = "borrowed";
            } else if (book.status === 'Restoration') {
                statusText = "Restoring";
                statusClass = "restoration";
            }

            card.innerHTML = `
                <div class="card-header-badge">
                    <span class="category-tag">${book.category}</span>
                    <span class="status-badge ${statusClass}">
                        <i class="fa-solid fa-circle"></i> ${statusText}
                    </span>
                </div>
                <h4>${book.title}</h4>
                <p class="book-author">${book.author}</p>
                <div class="card-footer-meta">
                    <span>${formatEraYear(book.year)}</span>
                    <span class="shelf-tag"><i class="fa-solid fa-compass"></i> ${book.shelf || 'Vault'}</span>
                </div>
            `;

            // Open Detail modal on click
            card.addEventListener('click', () => showBookDetails(book.id));
            
            // Access through enter key
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    showBookDetails(book.id);
                }
            });

            DOM.booksGrid.appendChild(card);
        });
    }
}

// Show Book Details Drawer Modal
function showBookDetails(id) {
    const book = archiveData.find(b => b.id === id);
    if (!book) return;

    selectedBookId = id;

    DOM.detailCategory.textContent = book.category.toUpperCase();
    DOM.detailTitle.textContent = book.title;
    DOM.detailAuthor.textContent = book.author;
    DOM.detailYear.textContent = formatEraYear(book.year);
    DOM.detailShelf.textContent = book.shelf || 'Vault Location Unspecified';
    DOM.detailRecordDate.textContent = book.dateAdded;
    DOM.detailDesc.textContent = book.description || 'No annotations recorded for this folio.';

    // Setup Status indicators
    DOM.detailStatusBadge.className = 'detail-status-indicator';
    let statusText = "Available in Vault";
    if (book.status === 'Available') {
        DOM.detailStatusBadge.classList.add('available');
    } else if (book.status === 'Borrowed') {
        DOM.detailStatusBadge.classList.add('borrowed');
        statusText = "Out on Study Loan";
    } else if (book.status === 'Restoration') {
        DOM.detailStatusBadge.classList.add('restoration');
        statusText = "Under Restoration & Preservation";
    }
    DOM.detailStatusBadge.querySelector('span').textContent = statusText;

    // Toggle button text based on status
    DOM.toggleLoanBtn.textContent = book.status === 'Available' ? 'Issue Study Loan' : 'Return to Vault';
    DOM.toggleLoanBtn.style.display = book.status === 'Restoration' ? 'none' : 'inline-flex';

    // Show Detail Modal
    DOM.detailModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close Modals
function closeAllModals() {
    DOM.addBookModal.classList.remove('active');
    DOM.detailModal.classList.remove('active');
    DOM.devNotesModal.classList.remove('active');
    document.body.style.overflow = '';
    selectedBookId = null;
    clearFormValidationErrors();
}

// Setup Event Listeners
function setupEventListeners() {
    // Filter controls change listeners
    DOM.searchBar.addEventListener('input', renderCatalog);
    DOM.sortBy.addEventListener('change', renderCatalog);
    
    document.querySelectorAll('input[name="category"]').forEach(radio => {
        radio.addEventListener('change', renderCatalog);
    });
    
    document.querySelectorAll('input[name="status"]').forEach(checkbox => {
        checkbox.addEventListener('change', renderCatalog);
    });

    // Reset filters
    const resetFn = () => {
        DOM.searchBar.value = '';
        document.querySelector('input[name="category"][value="all"]').checked = true;
        document.querySelectorAll('input[name="status"]').forEach(cb => cb.checked = true);
        DOM.sortBy.value = 'title-asc';
        renderCatalog();
    };
    DOM.resetFilters.addEventListener('click', resetFn);
    DOM.clearSearchBtn.addEventListener('click', resetFn);

    // Modal Add Book Toggles
    DOM.addBookBtn.addEventListener('click', () => {
        DOM.addBookModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        document.getElementById('bookTitle').focus();
    });
    DOM.closeAddModal.addEventListener('click', closeAllModals);
    DOM.cancelAddModal.addEventListener('click', closeAllModals);

    // Close details
    DOM.closeDetailModal.addEventListener('click', closeAllModals);

    // Toggle loan status
    DOM.toggleLoanBtn.addEventListener('click', () => {
        if (!selectedBookId) return;
        const book = archiveData.find(b => b.id === selectedBookId);
        if (book) {
            book.status = book.status === 'Available' ? 'Borrowed' : 'Available';
            updateStatistics();
            renderCatalog();
            showBookDetails(book.id); // Refresh detail badge UI
        }
    });

    // Delete record
    DOM.deleteRecordBtn.addEventListener('click', () => {
        if (!selectedBookId) return;
        if (confirm("Caution: Are you absolutely certain you wish to expunge this manuscript record from the official catalog Ledger? This action cannot be undone.")) {
            archiveData = archiveData.filter(b => b.id !== selectedBookId);
            updateStatistics();
            closeAllModals();
            renderCatalog();
        }
    });

    // Form Submit handling (Record book)
    DOM.addBookForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (validateBookForm()) {
            // Add book
            const titleInput = document.getElementById('bookTitle');
            const authorInput = document.getElementById('bookAuthor');
            const categorySelect = document.getElementById('bookCategory');
            const yearInput = document.getElementById('bookYear');
            const shelfInput = document.getElementById('bookShelf');
            const statusSelect = document.getElementById('bookStatus');
            const descTextarea = document.getElementById('bookDescription');

            const newBook = {
                id: `folio-00${archiveData.length + 1}_${Date.now().toString().slice(-4)}`,
                title: titleInput.value.trim(),
                author: authorInput.value.trim(),
                category: categorySelect.value,
                year: parseInt(yearInput.value),
                shelf: shelfInput.value.trim() || 'Vault Location Unspecified',
                status: statusSelect.value,
                description: descTextarea.value.trim(),
                dateAdded: new Date().toISOString().split('T')[0]
            };

            archiveData.push(newBook);
            DOM.addBookForm.reset();
            closeAllModals();
            updateStatistics();
            renderCatalog();
        }
    });

    // Dev Notes Modal Toggles
    DOM.devNotesBtn.addEventListener('click', (e) => {
        e.preventDefault();
        DOM.devNotesModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
    DOM.closeDevNotesModal.addEventListener('click', closeAllModals);
    DOM.closeDevNotesBtn.addEventListener('click', closeAllModals);

    // Click outside modal card to close
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-overlay')) {
            closeAllModals();
        }
    });

    // ESC key closes modals
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });

    // Mobile Navigation Menu Toggle
    DOM.mobileMenuBtn.addEventListener('click', () => {
        const expanded = DOM.mobileMenuBtn.getAttribute('aria-expanded') === 'true';
        DOM.mobileMenuBtn.setAttribute('aria-expanded', !expanded);
        DOM.navigationBar.classList.toggle('active');
    });

    // Close menu when nav links clicked (mobile view)
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            DOM.mobileMenuBtn.setAttribute('aria-expanded', 'false');
            DOM.navigationBar.classList.remove('active');
        });
    });
}

// Form validation routines
function validateBookForm() {
    let isValid = true;

    const titleInput = document.getElementById('bookTitle');
    const authorInput = document.getElementById('bookAuthor');
    const categorySelect = document.getElementById('bookCategory');
    const yearInput = document.getElementById('bookYear');

    // Title validation
    if (titleInput.value.trim() === '') {
        showInputError(titleInput, 'titleError');
        isValid = false;
    } else {
        clearInputError(titleInput, 'titleError');
    }

    // Author validation
    if (authorInput.value.trim() === '') {
        showInputError(authorInput, 'authorError');
        isValid = false;
    } else {
        clearInputError(authorInput, 'authorError');
    }

    // Category validation
    if (categorySelect.value === '') {
        showInputError(categorySelect, 'categoryError');
        isValid = false;
    } else {
        clearInputError(categorySelect, 'categoryError');
    }

    // Year validation
    const yearVal = parseInt(yearInput.value);
    if (isNaN(yearVal) || yearVal < -10000 || yearVal > 2026) {
        showInputError(yearInput, 'yearError');
        isValid = false;
    } else {
        clearInputError(yearInput, 'yearError');
    }

    return isValid;
}

function showInputError(inputEl, errorId) {
    const group = inputEl.closest('.form-group');
    group.classList.add('invalid');
}

function clearInputError(inputEl, errorId) {
    const group = inputEl.closest('.form-group');
    group.classList.remove('invalid');
}

function clearFormValidationErrors() {
    document.querySelectorAll('.form-group').forEach(group => {
        group.classList.remove('invalid');
    });
}
