/**
 * app.js
 * Logika utama aplikasi Jurnal Pembelajaran Harian
 * Menggunakan LocalStorage untuk menyimpan data secara persisten di browser.
 */

const STORAGE_KEY = 'JURNAL_PEMBELAJARAN_DATA';

// Class untuk mengelola data
class LearningManager {
    constructor() {
        this.entries = this.loadData();
    }

    // Memuat data dari LocalStorage
    loadData() {
        const data = localStorage.getItem(STORAGE_KEY);
        try {
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Gagal membaca data dari LocalStorage', error);
            return [];
        }
    }

    // Menyimpan data ke LocalStorage
    saveData() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.entries));
    }

    // Menambah catatan baru (di urutan teratas)
    addEntry(topic, duration, notes) {
        const entry = {
            id: 'entry_' + Date.now(),
            topic: topic,
            duration: parseInt(duration),
            notes: notes,
            timestamp: new Date().toISOString()
        };
        
        this.entries.unshift(entry);
        this.saveData();
        return entry;
    }

    getEntries() {
        return this.entries;
    }
}

// Inisialisasi Utama
document.addEventListener('DOMContentLoaded', () => {
    const manager = new LearningManager();
    const form = document.getElementById('learning-form');
    const entriesList = document.getElementById('entries-list');
    const totalCount = document.getElementById('total-count');

    // Mencegah XSS sederhana dengan escaping text
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Format tanggal ke format Indonesia yang mudah dibaca
    function formatDate(isoString) {
        const date = new Date(isoString);
        return new Intl.DateTimeFormat('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }

    // Render ulang tampilan list catatan
    function renderUI() {
        const entries = manager.getEntries();
        totalCount.textContent = `${entries.length} Catatan`;
        entriesList.innerHTML = '';

        if (entries.length === 0) {
            entriesList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📚</div>
                    <h3>Belum ada catatan</h3>
                    <p>Mulai catat sesi belajarmu hari ini untuk membangun kebiasaan baik!</p>
                </div>
            `;
            return;
        }

        entries.forEach(entry => {
            const card = document.createElement('div');
            card.className = 'entry-card fade-in';
            card.innerHTML = `
                <div class="entry-header">
                    <h3 class="entry-topic">${escapeHtml(entry.topic)}</h3>
                    <div class="entry-meta">
                        <span>⏳ ${entry.duration} Menit</span>
                        <span>📅 ${formatDate(entry.timestamp)}</span>
                    </div>
                </div>
                <div class="entry-notes">${escapeHtml(entry.notes)}</div>
            `;
            entriesList.appendChild(card);
        });
    }

    // Handle submit form
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const topicInput = document.getElementById('topic');
        const durationInput = document.getElementById('duration');
        const notesInput = document.getElementById('notes');

        const topic = topicInput.value.trim();
        const duration = durationInput.value;
        const notes = notesInput.value.trim();

        if (topic && duration && notes) {
            manager.addEntry(topic, duration, notes);
            
            // Reset form dan render ulang
            form.reset();
            topicInput.focus();
            renderUI();
        }
    });

    // Render data awal saat halaman dimuat
    renderUI();
});
