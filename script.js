// Movie Watchlist Application
let movies = [];
let currentFilter = 'all';
let currentSearch = '';

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    loadMovies();
    setupEventListeners();
    updateStats();
    renderMovies();
});

// Event Listeners
function setupEventListeners() {
    // Form submission
    document.getElementById('movieForm').addEventListener('submit', handleAddMovie);
    
    // Search functionality
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    document.getElementById('clearSearch').addEventListener('click', clearSearch);
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            renderMovies();
        });
    });
}

// Handle form submission
function handleAddMovie(e) {
    e.preventDefault();
    
    const title = document.getElementById('movieTitle').value.trim();
    const year = document.getElementById('movieYear').value.trim();
    const notes = document.getElementById('movieNotes').value.trim();
    
    if (!title) {
        alert('Please enter a movie title');
        return;
    }
    
    const movie = {
        id: Date.now(),
        title: title,
        year: year || null,
        watched: false,
        rating: 0,
        notes: notes || '',
        dateAdded: new Date().toISOString()
    };
    
    movies.push(movie);
    saveMovies();
    renderMovies();
    updateStats();
    
    // Reset form
    document.getElementById('movieForm').reset();
}

// Handle search
function handleSearch(e) {
    currentSearch = e.target.value.toLowerCase().trim();
    const clearBtn = document.getElementById('clearSearch');
    
    if (currentSearch) {
        clearBtn.style.display = 'block';
    } else {
        clearBtn.style.display = 'none';
    }
    
    renderMovies();
}

// Clear search
function clearSearch() {
    document.getElementById('searchInput').value = '';
    currentSearch = '';
    document.getElementById('clearSearch').style.display = 'none';
    renderMovies();
}

// Toggle watched status
function toggleWatched(id) {
    const movie = movies.find(m => m.id === id);
    if (movie) {
        movie.watched = !movie.watched;
        saveMovies();
        renderMovies();
        updateStats();
    }
}

// Update rating
function updateRating(id, rating) {
    const movie = movies.find(m => m.id === id);
    if (movie) {
        movie.rating = rating;
        saveMovies();
        renderMovies();
    }
}

// Update notes
function updateNotes(id, notes) {
    const movie = movies.find(m => m.id === id);
    if (movie) {
        movie.notes = notes;
        saveMovies();
    }
}

// Delete movie
function deleteMovie(id) {
    if (confirm('Are you sure you want to remove this movie from your watchlist?')) {
        movies = movies.filter(m => m.id !== id);
        saveMovies();
        renderMovies();
        updateStats();
    }
}

// Render movies
function renderMovies() {
    const movieList = document.getElementById('movieList');
    
    // Filter movies
    let filteredMovies = movies;
    
    // Apply search filter
    if (currentSearch) {
        filteredMovies = filteredMovies.filter(movie => 
            movie.title.toLowerCase().includes(currentSearch)
        );
    }
    
    // Apply status filter
    if (currentFilter === 'watched') {
        filteredMovies = filteredMovies.filter(movie => movie.watched);
    } else if (currentFilter === 'unwatched') {
        filteredMovies = filteredMovies.filter(movie => !movie.watched);
    }
    
    // Clear existing content
    movieList.innerHTML = '';
    
    // Show empty state
    if (filteredMovies.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        if (currentSearch || currentFilter !== 'all') {
            emptyState.innerHTML = `
                <p>🔍 No movies found</p>
                <p class="empty-subtitle">Try adjusting your search or filter</p>
            `;
        } else {
            emptyState.innerHTML = `
                <p>🎥 Your watchlist is empty</p>
                <p class="empty-subtitle">Add your first movie to get started!</p>
            `;
        }
        movieList.appendChild(emptyState);
        return;
    }
    
    // Render movie cards
    filteredMovies.forEach(movie => {
        const movieCard = createMovieCard(movie);
        movieList.appendChild(movieCard);
    });
}

// Create movie card element
function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = `movie-card ${movie.watched ? 'watched' : 'unwatched'}`;
    
    const dateAdded = new Date(movie.dateAdded).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    
    card.innerHTML = `
        <div class="movie-header">
            <div style="flex: 1;">
                <div class="movie-title">${escapeHtml(movie.title)}</div>
                ${movie.year ? `<div class="movie-year">${movie.year}</div>` : ''}
            </div>
            <button class="delete-btn" onclick="deleteMovie(${movie.id})" title="Delete movie">×</button>
        </div>
        
        <div class="watched-toggle">
            <div class="toggle-switch ${movie.watched ? 'active' : ''}" onclick="toggleWatched(${movie.id})">
                <div class="toggle-slider"></div>
            </div>
            <span class="toggle-label">${movie.watched ? 'Watched' : 'To Watch'}</span>
        </div>
        
        <div class="rating-section">
            <span class="rating-label">Rating:</span>
            <div class="star-rating">
                ${[1, 2, 3, 4, 5].map(star => `
                    <span class="star ${star <= movie.rating ? 'active' : ''}" 
                          onclick="updateRating(${movie.id}, ${star})"
                          title="${star} star${star > 1 ? 's' : ''}">★</span>
                `).join('')}
            </div>
        </div>
        
        <div class="notes-section">
            <label class="notes-label">Notes:</label>
            <textarea class="notes-textarea" 
                      placeholder="Add your thoughts about this movie..."
                      onblur="updateNotes(${movie.id}, this.value)">${escapeHtml(movie.notes)}</textarea>
        </div>
        
        <div class="date-added">Added on ${dateAdded}</div>
    `;
    
    return card;
}

// Update statistics
function updateStats() {
    const total = movies.length;
    const watched = movies.filter(m => m.watched).length;
    const unwatched = total - watched;
    
    document.getElementById('totalMovies').textContent = total;
    document.getElementById('watchedMovies').textContent = watched;
    document.getElementById('unwatchedMovies').textContent = unwatched;
}

// Save movies to localStorage
function saveMovies() {
    localStorage.setItem('movieWatchlist', JSON.stringify(movies));
}

// Load movies from localStorage
function loadMovies() {
    const saved = localStorage.getItem('movieWatchlist');
    if (saved) {
        try {
            movies = JSON.parse(saved);
        } catch (e) {
            console.error('Error loading movies:', e);
            movies = [];
        }
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

