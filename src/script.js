// State
let notes = JSON.parse(localStorage.getItem('notes')) || [];

// DOM Elements
const noteForm = document.getElementById('noteForm');
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const notesContainer = document.getElementById('notesContainer');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const searchDate = document.getElementById('searchDate');
const searchBtn = document.getElementById('searchBtn');
const clearSearchBtn = document.getElementById('clearSearchBtn');

// Initialize
function init() {
  renderNotes();
  
  // Event Listeners
  noteForm.addEventListener('submit', handleAddNote);
  searchBtn.addEventListener('click', renderNotes);
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') renderNotes();
  });
  clearSearchBtn.addEventListener('click', clearSearch);
}

// Add Note
function handleAddNote(e) {
  e.preventDefault();
  
  const title = noteTitle.value.trim();
  const content = noteContent.value.trim();
  
  if (!title || !content) return;
  
  const now = new Date();
  
  // Create YYYY-MM-DD formatting matching the standard <input type="date"> format
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const dateStr = `${year}-${month}-${day}`;
  
  const displayDate = now.toLocaleDateString('en-US', { 
    month: 'short', day: 'numeric', year: 'numeric' 
  });

  const newNote = {
    id: Date.now().toString(),
    title,
    content,
    dateStr,
    displayDate,
    timestamp: now.getTime()
  };
  
  notes.unshift(newNote);
  saveNotes();
  
  // Reset form
  noteForm.reset();
  
  renderNotes();
}

// Delete Note
function deleteNote(id) {
  const noteEl = document.getElementById(`note-${id}`);
  if (noteEl) {
    // Add exit animation styles before removing
    noteEl.style.opacity = '0';
    noteEl.style.transform = 'scale(0.95)';
    setTimeout(() => {
      notes = notes.filter(n => n.id !== id);
      saveNotes();
      renderNotes();
    }, 200);
  } else {
    notes = notes.filter(n => n.id !== id);
    saveNotes();
    renderNotes();
  }
}

// Make delete function available globally for inline onclick
window.deleteNote = deleteNote;

// Save to LocalStorage
function saveNotes() {
  localStorage.setItem('notes', JSON.stringify(notes));
}

// Clear Search
function clearSearch() {
  searchInput.value = '';
  searchDate.value = '';
  renderNotes();
}

// Render Notes
function renderNotes() {
  const searchTerm = searchInput.value.toLowerCase();
  const dateTerm = searchDate.value;
  
  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchTerm) || 
                          note.content.toLowerCase().includes(searchTerm);
    const matchesDate = dateTerm ? note.dateStr === dateTerm : true;
    
    return matchesSearch && matchesDate;
  });
  
  notesContainer.innerHTML = '';
  
  if (filteredNotes.length === 0) {
    emptyState.classList.remove('hidden');
    emptyState.classList.add('flex');
  } else {
    emptyState.classList.add('hidden');
    emptyState.classList.remove('flex');
    
    filteredNotes.forEach(note => {
      const noteEl = document.createElement('div');
      noteEl.id = `note-${note.id}`;
      // Beautiful card styling matching the new guidelines
      noteEl.className = 'bg-white p-6 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-100 flex flex-col group transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] h-[280px]';
      
      noteEl.innerHTML = `
        <div class="flex justify-between items-start mb-4 gap-3">
          <div class="flex-1 min-w-0">
             <h3 class="font-serif text-xl text-stone-900 truncate" title="${escapeHtml(note.title)}">${escapeHtml(note.title)}</h3>
             <div class="text-[11px] font-bold tracking-wider uppercase text-stone-400 mt-1 flex items-center gap-1.5">
               <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
               ${note.displayDate}
             </div>
          </div>
          
          <button onclick="deleteNote('${note.id}')" class="text-stone-300 hover:text-red-600 hover:bg-red-50 p-2.5 -mr-2 -mt-2 rounded-full transition-all shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100 active:scale-95" aria-label="Delete Note">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
          </button>
        </div>
        
        <div class="flex-1 overflow-hidden relative mt-1">
          <p class="text-stone-600 text-[15px] whitespace-pre-wrap leading-relaxed">${escapeHtml(note.content)}</p>
          <div class="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white to-transparent pointer-events-none"></div>
        </div>
      `;
      
      notesContainer.appendChild(noteEl);
    });
  }
}

// Utility to escape HTML and prevent XSS
function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return String(unsafe)
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}

// Run init
init();
