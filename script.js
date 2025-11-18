        // Données de démonstration
        let agences = JSON.parse(localStorage.getItem('agences')) || [];
        let comptables = JSON.parse(localStorage.getItem('comptables')) || [];
        let exploitations = JSON.parse(localStorage.getItem('exploitations')) || [];

        // Initialisation
        document.addEventListener('DOMContentLoaded', function () {
            updateStats();
            renderAgences();
            renderComptables();
            renderExploitations();
            renderRapports();
            populateSelects();

            document.getElementById('comptable-form').addEventListener('submit', function (e) {
                e.preventDefault();

                const nomComptable = document.getElementById('nom_comptable').value;
                const agenceComptable = document.getElementById('agence_comptable').value;

                // Vérification que l'agence existe
                if (!agences.find(a => a.nom === agenceComptable)) {
                    alert("Veuillez sélectionner une agence valide");
                    return;
                }

                const comptable = {
                    id: Date.now(),
                    nom: nomComptable,
                    age: document.getElementById('age').value,
                    telephone: document.getElementById('telephone').value,
                    agence: agenceComptable
                };

                comptables.push(comptable);
                saveData();
                renderComptables();
                populateSelects();
                updateStats();
                this.reset();
            });
        });

        // Fonctions pour les onglets
        function openTab(tabName) {
            const tabs = document.querySelectorAll('.tab-content');
            const tabButtons = document.querySelectorAll('.tab');

            tabs.forEach(tab => tab.classList.remove('active'));
            tabButtons.forEach(button => button.classList.remove('active'));

            document.getElementById(tabName).classList.add('active');
            event.currentTarget.classList.add('active');

            // Ajoutez cette partie pour rafraîchir les rapports
            if (tabName === 'rapports') {
                renderRapports();
            }
        }

        // Gestion des agences
        document.getElementById('agence-form').addEventListener('submit', function (e) {
            e.preventDefault();

            const agence = {
                id: Date.now(),
                nom: document.getElementById('nom_agence').value,
                directeur: document.getElementById('directeur').value,
                ville: document.getElementById('ville_agence').value
            };

            agences.push(agence);
            saveData();
            renderAgences();
            populateSelects();
            updateStats();
            this.reset();
        });

        // Gestion des comptables
        document.getElementById('comptable-form').addEventListener('submit', function (e) {
            e.preventDefault();

            const comptable = {
                id: Date.now(),
                nom: document.getElementById('nom_comptable').value,
                age: document.getElementById('age').value,
                telephone: document.getElementById('telephone').value,
                agence: document.getElementById('agence_comptable').value
            };

            comptables.push(comptable);
            saveData();
            renderComptables();
            populateSelects();
            updateStats();
            this.reset();
        });

        // Gestion des exploitations
        document.getElementById('exploitation-form').addEventListener('submit', function (e) {
            e.preventDefault();

            const exploitation = {
                id: Date.now(),
                nom: document.getElementById('nom_exploitation').value,
                commune: document.getElementById('commune').value,
                sau: document.getElementById('sau').value,
                comptable: document.getElementById('comptable_exploitation').value
            };

            exploitations.push(exploitation);
            saveData();
            renderExploitations();
            updateStats();
            renderRapports();
            this.reset();
        });

        // Fonctions de rendu
        function renderAgences() {
            const tbody = document.getElementById('agences-list');
            tbody.innerHTML = '';

            agences.forEach(agence => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${agence.nom}</td>
                    <td>${agence.directeur}</td>
                    <td>${agence.ville}</td>
                    <td class="actions">
                        <button onclick="editAgence(${agence.id})">Modifier</button>
                        <button class="btn-danger" onclick="deleteAgence(${agence.id})">Supprimer</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        function renderRapports() {
            const tbody = document.getElementById('rapport-list');
            tbody.innerHTML = '';

            // Vérifiez s'il y a des données
            if (exploitations.length === 0) {
                const tr = document.createElement('tr');
                tr.innerHTML = `<td colspan="9" style="text-align: center;">Aucune exploitation enregistrée</td>`;
                tbody.appendChild(tr);
                return;
            }

            exploitations.forEach(exploitation => {
                const comptable = comptables.find(c => c.nom === exploitation.comptable);
                const agence = agences.find(a => a.nom === comptable?.agence);

                const tr = document.createElement('tr');
                tr.innerHTML = `
                        <td>${exploitation.nom || 'N/A'}</td>
                        <td>${exploitation.commune || 'N/A'}</td>
                        <td>${exploitation.sau ? exploitation.sau + ' ha' : 'N/A'}</td>
                        <td>${exploitation.comptable || 'N/A'}</td>
                        <td>${comptable ? comptable.age : 'N/A'}</td>
                        <td>${comptable ? comptable.telephone : 'N/A'}</td>
                        <td>${agence ? agence.nom : 'N/A'}</td>
                        <td>${agence ? agence.directeur : 'N/A'}</td>
                        <td>${agence ? agence.ville : 'N/A'}</td>
                     `;
                tbody.appendChild(tr);
            });

            // Mettez à jour les statistiques visuelles
            updateVisualStats();
        }

        function updateVisualStats() {
            // Statistiques par agence
            const agenceStats = {};
            agences.forEach(agence => {
                agenceStats[agence.nom] = {
                    comptables: comptables.filter(c => c.agence === agence.nom).length,
                    exploitations: exploitations.filter(e => {
                        const comptable = comptables.find(c => c.nom === e.comptable);
                        return comptable && comptable.agence === agence.nom;
                    }).length
                };
            });

            // Statistiques par comptable
            const comptableStats = {};
            comptables.forEach(comptable => {
                comptableStats[comptable.nom] = {
                    exploitations: exploitations.filter(e => e.comptable === comptable.nom).length,
                    agence: comptable.agence
                };
            });

            // Mettez à jour l'affichage des graphiques (version texte simple)
            const chartAgences = document.getElementById('chart-agences');
            const chartComptables = document.getElementById('chart-comptables');

            chartAgences.innerHTML = '<h4>Répartition par Agence</h4>';
            for (const agence in agenceStats) {
                const div = document.createElement('div');
                div.style.margin = '5px 0';
                div.style.padding = '5px';
                div.style.backgroundColor = '#f0f0f0';
                div.innerHTML = `<strong>${agence}</strong>: ${agenceStats[agence].exploitations} exploitation(s) - ${agenceStats[agence].comptables} comptable(s)`;
                chartAgences.appendChild(div);
            }

            chartComptables.innerHTML = '<h4>Répartition par Comptable</h4>';
            for (const comptable in comptableStats) {
                const div = document.createElement('div');
                div.style.margin = '5px 0';
                div.style.padding = '5px';
                div.style.backgroundColor = '#f0f0f0';
                div.innerHTML = `<strong>${comptable}</strong>: ${comptableStats[comptable].exploitations} exploitation(s) - Agence: ${comptableStats[comptable].agence}`;
                chartComptables.appendChild(div);
            }
        }

        function renderExploitations() {
            const tbody = document.getElementById('exploitations-list');
            tbody.innerHTML = '';

            exploitations.forEach(exploitation => {
                const comptable = comptables.find(c => c.nom === exploitation.comptable);
                const agence = agences.find(a => a.nom === comptable?.agence);

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${exploitation.nom}</td>
                    <td>${exploitation.commune}</td>
                    <td>${exploitation.sau} ha</td>
                    <td>${exploitation.comptable}</td>
                    <td>${agence ? agence.nom : 'N/A'}</td>
                    <td class="actions">
                        <button onclick="editExploitation(${exploitation.id})">Modifier</button>
                        <button class="btn-danger" onclick="deleteExploitation(${exploitation.id})">Supprimer</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        function renderComptables() {
            const tbody = document.getElementById('comptables-list');
            tbody.innerHTML = '';

            comptables.forEach(comptable => {
                const agence = agences.find(a => a.nom === comptable.agence);
                const tr = document.createElement('tr'); // AJOUTEZ CETTE LIGNE MANQUANTE
                tr.innerHTML = `
            <td>${comptable.nom}</td>
            <td>${comptable.age}</td>
            <td>${comptable.telephone}</td>
            <td>${comptable.agence}</td>
            <td class="actions">
                <button onclick="editComptable(${comptable.id})">Modifier</button>
                <button class="btn-danger" onclick="deleteComptable(${comptable.id})">Supprimer</button>
            </td>
        `;
                tbody.appendChild(tr);
            });
        }



        function populateSelects() {
            const agenceSelect = document.getElementById('agence_comptable');
            const comptableSelect = document.getElementById('comptable_exploitation');

            agenceSelect.innerHTML = '<option value="">Sélectionner une agence</option>';
            comptableSelect.innerHTML = '<option value="">Sélectionner un comptable</option>';

            agences.forEach(agence => {
                const option = document.createElement('option');
                option.value = agence.nom;
                option.textContent = agence.nom;
                agenceSelect.appendChild(option);
            });

            comptables.forEach(comptable => {
                const option = document.createElement('option');
                option.value = comptable.nom;
                option.textContent = comptable.nom;
                comptableSelect.appendChild(option);
            });
        }

        function updateStats() {
            document.getElementById('agences-count').textContent = agences.length;
            document.getElementById('comptables-count').textContent = comptables.length;
            document.getElementById('exploitations-count').textContent = exploitations.length;
        }

        function saveData() {
            localStorage.setItem('agences', JSON.stringify(agences));
            localStorage.setItem('comptables', JSON.stringify(comptables));
            localStorage.setItem('exploitations', JSON.stringify(exploitations));
        }

        // Fonctions de suppression (simplifiées)
        function deleteAgence(id) {
            if (confirm('Êtes-vous sûr de vouloir supprimer cette agence ?')) {
                agences = agences.filter(a => a.id !== id);
                // Supprimer aussi les comptables et exploitations associés
                comptables = comptables.filter(c => {
                    const agence = agences.find(a => a.nom === c.agence);
                    return agence !== undefined;
                });
                saveData();
                renderAgences();
                renderComptables();
                renderExploitations();
                populateSelects();
                updateStats();
            }
        }

        function deleteComptable(id) {
            if (confirm('Êtes-vous sûr de vouloir supprimer ce comptable ?')) {
                comptables = comptables.filter(c => c.id !== id);
                // Supprimer aussi les exploitations associées
                exploitations = exploitations.filter(e => {
                    const comptable = comptables.find(c => c.nom === e.comptable);
                    return comptable !== undefined;
                });
                saveData();
                renderComptables();
                renderExploitations();
                populateSelects();
                updateStats();
            }
        }

        function deleteExploitation(id) {
            if (confirm('Êtes-vous sûr de vouloir supprimer cette exploitation ?')) {
                exploitations = exploitations.filter(e => e.id !== id);
                saveData();
                renderExploitations();
                updateStats();
            }
        }

        // Fonctions d'édition (à implémenter)
        function editAgence(id) {
            const agence = agences.find(a => a.id === id);
            if (agence) {
                document.getElementById('nom_agence').value = agence.nom;
                document.getElementById('directeur').value = agence.directeur;
                document.getElementById('ville_agence').value = agence.ville;

                // Supprimer l'ancienne agence
                agences = agences.filter(a => a.id !== id);
                saveData();
                renderAgences();
            }
        }

        function editComptable(id) {
            const comptable = comptables.find(c => c.id === id);
            if (comptable) {
                document.getElementById('nom_comptable').value = comptable.nom;
                document.getElementById('age').value = comptable.age;
                document.getElementById('telephone').value = comptable.telephone;
                document.getElementById('agence_comptable').value = comptable.agence;

                // Supprimer l'ancien comptable
                comptables = comptables.filter(c => c.id !== id);
                saveData();
                renderComptables();
            }
        }

        function editExploitation(id) {
            const exploitation = exploitations.find(e => e.id === id);
            if (exploitation) {
                document.getElementById('nom_exploitation').value = exploitation.nom;
                document.getElementById('commune').value = exploitation.commune;
                document.getElementById('sau').value = exploitation.sau;
                document.getElementById('comptable_exploitation').value = exploitation.comptable;

                // Supprimer l'ancienne exploitation
                exploitations = exploitations.filter(e => e.id !== id);
                saveData();
                renderExploitations();
            }
        }

        // Fonction de recherche (basique)
        document.getElementById('search-agence').addEventListener('input', function (e) {
            const searchTerm = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#agences-list tr');

            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(searchTerm) ? '' : 'none';
            });
        });

        document.getElementById('search-comptable').addEventListener('input', function (e) {
            const searchTerm = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#comptables-list tr');

            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(searchTerm) ? '' : 'none';
            });
        });

        document.getElementById('search-exploitation').addEventListener('input', function (e) {
            const searchTerm = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#exploitations-list tr');

            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(searchTerm) ? '' : 'none';
            });
        });