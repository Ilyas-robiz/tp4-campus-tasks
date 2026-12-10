import React, { useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';
type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};
type Filtre = 'toutes' | 'attente';

const BUDGET = 200;
const CATEGORIES: Categorie[] = ['Cours', 'Transport', 'Vie'];

const DONNEES_INITIALES: Depense[] = [
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
];

// Arrondi à 2 décimales pour éviter les erreurs de virgule flottante (0.1 + 0.2)
const arrondir = (n: number) => Math.round(n * 100) / 100;
// Affichage à la française : 12.5 -> "12,5"
const formater = (n: number) => String(arrondir(n)).replace('.', ',');

// Retourne soit { montant }, soit { erreur }
function analyserMontant(texte: string): { montant?: number; erreur?: string } {
  const propre = texte.trim().replace(',', '.');
  if (propre === '') return { erreur: 'Le montant est obligatoire.' };
  if (!/^\d+(\.\d+)?$/.test(propre)) {
    return { erreur: 'Montant invalide : saisissez un nombre positif (ex. 12,5).' };
  }
  const decimales = propre.includes('.') ? propre.split('.')[1].length : 0;
  if (decimales > 2) {
    return { erreur: 'Le montant ne peut avoir que deux chiffres après la virgule.' };
  }
  const valeur = Number(propre);
  if (valeur <= 0) return { erreur: 'Le montant doit être strictement supérieur à 0.' };
  return { montant: valeur };
}

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>(DONNEES_INITIALES);
  const [libelle, setLibelle] = useState('');
  const [montantTexte, setMontantTexte] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [erreur, setErreur] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<Filtre>('toutes');

  // Compteur d'identifiants : ne revient jamais en arrière, même après suppression
  const prochainId = useRef(
    Math.max(0, ...DONNEES_INITIALES.map(d => d.id)) + 1
  );

  // ----- Statistiques (toujours sur TOUTES les dépenses) -----
  const total = arrondir(depenses.reduce((s, d) => s + d.montant, 0));
  const valide = arrondir(
    depenses.filter(d => d.validee).reduce((s, d) => s + d.montant, 0)
  );
  const attente = arrondir(total - valide);
  const restant = arrondir(BUDGET - total);
  const messageBudget =
    restant >= 0
      ? `Budget restant : ${formater(restant)} MAD`
      : `Budget dépassé de ${formater(-restant)} MAD`;

  // ----- Liste visible (le filtre n'affecte que l'affichage) -----
  const visibles =
    filtre === 'attente' ? depenses.filter(d => !d.validee) : depenses;

  // ----- Formulaire -----
  const reinitialiserFormulaire = () => {
    setLibelle('');
    setMontantTexte('');
    setCategorie('Cours');
    setErreur('');
    setEditId(null);
  };

  const soumettre = () => {
    const libelleNet = libelle.trim();
    if (libelleNet === '') {
      setErreur('Le libellé ne peut pas être vide.');
      return;
    }
    const { montant, erreur: erreurMontant } = analyserMontant(montantTexte);
    if (erreurMontant || montant === undefined) {
      setErreur(erreurMontant ?? 'Montant invalide.');
      return;
    }

    if (editId !== null) {
      // Modification : même id, mise à jour immuable
      setDepenses(prev =>
        prev.map(d =>
          d.id === editId ? { ...d, libelle: libelleNet, montant, categorie } : d
        )
      );
    } else {
      const nouvelle: Depense = {
        id: prochainId.current++,
        libelle: libelleNet,
        montant,
        categorie,
        validee: false,
      };
      setDepenses(prev => [...prev, nouvelle]);
    }
    reinitialiserFormulaire();
  };

  // ----- Actions sur les cartes -----
  const basculerStatut = (id: number) => {
    setDepenses(prev =>
      prev.map(d => (d.id === id ? { ...d, validee: !d.validee } : d))
    );
  };

  const commencerEdition = (d: Depense) => {
    setEditId(d.id);
    setLibelle(d.libelle);
    setMontantTexte(String(d.montant).replace('.', ','));
    setCategorie(d.categorie);
    setErreur('');
  };

  const supprimer = (id: number) => {
    setDepenses(prev => prev.filter(d => d.id !== id));
    // Si l'élément supprimé était en cours d'édition, on quitte le mode édition
    if (editId === id) reinitialiserFormulaire();
  };

  // ----- Rendu -----
  const entete = (
    <View>
      <Text style={styles.titre}>CampusBudget</Text>
      <Text style={styles.sousTitre}>Mes dépenses étudiantes</Text>

      <View style={styles.resume}>
        <Text style={styles.resumeGras}>
          Total : {formater(total)} MAD ({depenses.length} dépense
          {depenses.length > 1 ? 's' : ''})
        </Text>
        <Text style={styles.resumeTexte}>Validé : {formater(valide)} MAD</Text>
        <Text style={styles.resumeTexte}>En attente : {formater(attente)} MAD</Text>
        <Text style={[styles.resumeGras, restant < 0 && styles.depassement]}>
          {messageBudget}
        </Text>
      </View>

      <View style={styles.formulaire}>
        <Text style={styles.formTitre}>
          {editId !== null ? 'Modifier la dépense' : 'Nouvelle dépense'}
        </Text>
        <TextInput
          style={styles.champ}
          placeholder="Libellé"
          value={libelle}
          onChangeText={setLibelle}
        />
        <TextInput
          style={styles.champ}
          placeholder="Montant en MAD (ex. 12,5)"
          keyboardType="decimal-pad"
          value={montantTexte}
          onChangeText={setMontantTexte}
        />
        <View style={styles.ligne}>
          {CATEGORIES.map(c => (
            <Pressable
              key={c}
              onPress={() => setCategorie(c)}
              style={[styles.chip, categorie === c && styles.chipActif]}
            >
              <Text style={[styles.chipTexte, categorie === c && styles.chipTexteActif]}>
                {c}
              </Text>
            </Pressable>
          ))}
        </View>
        {erreur !== '' && <Text style={styles.erreur}>{erreur}</Text>}
        <View style={styles.ligne}>
          <Pressable style={[styles.bouton, styles.boutonPrincipal]} onPress={soumettre}>
            <Text style={styles.boutonTexteClair}>
              {editId !== null ? 'Enregistrer' : 'Ajouter'}
            </Text>
          </Pressable>
          {editId !== null && (
            <Pressable style={[styles.bouton, styles.boutonSecondaire]} onPress={reinitialiserFormulaire}>
              <Text style={styles.boutonTexteSombre}>Annuler</Text>
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.ligne}>
        {(['toutes', 'attente'] as Filtre[]).map(f => (
          <Pressable
            key={f}
            onPress={() => setFiltre(f)}
            style={[styles.chip, filtre === f && styles.chipActif]}
          >
            <Text style={[styles.chipTexte, filtre === f && styles.chipTexteActif]}>
              {f === 'toutes' ? 'Toutes' : 'En attente'}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={styles.contenu}
      data={visibles}
      keyExtractor={d => String(d.id)}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={entete}
      ListEmptyComponent={
        <Text style={styles.vide}>
          {depenses.length === 0
            ? 'Aucune dépense enregistrée.'
            : 'Aucune dépense en attente.'}
        </Text>
      }
      renderItem={({ item }) => (
        <View style={[styles.carte, editId === item.id && styles.carteEdition]}>
          <Text style={styles.carteTitre}>
            {item.libelle} : {formater(item.montant)} MAD
          </Text>
          <Text style={styles.carteInfo}>
            {item.categorie} | {item.validee ? 'Validée' : 'En attente'}
          </Text>
          <View style={styles.ligne}>
            <Pressable style={styles.action} onPress={() => basculerStatut(item.id)}>
              <Text style={styles.actionTexte}>
                {item.validee ? 'Remettre en attente' : 'Valider'}
              </Text>
            </Pressable>
            <Pressable style={styles.action} onPress={() => commencerEdition(item)}>
              <Text style={styles.actionTexte}>Modifier</Text>
            </Pressable>
            <Pressable style={styles.action} onPress={() => supprimer(item.id)}>
              <Text style={[styles.actionTexte, styles.actionSupprimer]}>Supprimer</Text>
            </Pressable>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F2F7FD' },
  contenu: { paddingTop: 56, paddingHorizontal: 16, paddingBottom: 40 },
  titre: { fontSize: 27, fontWeight: 'bold', color: '#00235C' },
  sousTitre: { color: '#4C5360', marginTop: 4, marginBottom: 14 },
  resume: {
    padding: 14, borderRadius: 14, backgroundColor: '#DCEBFF',
    marginBottom: 14, gap: 4,
  },
  resumeGras: { color: '#00235C', fontWeight: 'bold', fontSize: 16 },
  resumeTexte: { color: '#00235C', fontSize: 14 },
  depassement: { color: '#B00020' },
  formulaire: {
    padding: 14, borderRadius: 14, backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#D8E6F8', marginBottom: 14, gap: 10,
  },
  formTitre: { fontWeight: 'bold', color: '#00235C', fontSize: 16 },
  champ: {
    borderWidth: 1, borderColor: '#B9CCE6', borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#F8FBFF',
  },
  ligne: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: '#0A3A9C', backgroundColor: '#FFFFFF',
  },
  chipActif: { backgroundColor: '#0A3A9C' },
  chipTexte: { color: '#0A3A9C', fontWeight: '600' },
  chipTexteActif: { color: '#FFFFFF' },
  erreur: { color: '#B00020', fontWeight: '600' },
  bouton: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 10 },
  boutonPrincipal: { backgroundColor: '#0A3A9C' },
  boutonSecondaire: { backgroundColor: '#E3EAF4' },
  boutonTexteClair: { color: '#FFFFFF', fontWeight: 'bold' },
  boutonTexteSombre: { color: '#00235C', fontWeight: 'bold' },
  carte: {
    padding: 14, backgroundColor: '#FFFFFF', borderRadius: 12,
    borderWidth: 1, borderColor: '#D8E6F8', marginTop: 10,
  },
  carteEdition: { borderColor: '#0A3A9C', borderWidth: 2 },
  carteTitre: { fontWeight: 'bold', fontSize: 17, color: '#00235C' },
  carteInfo: { color: '#3D4A5C', marginTop: 3, marginBottom: 10 },
  action: {
    paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8,
    backgroundColor: '#EEF4FC',
  },
  actionTexte: { color: '#0A3A9C', fontWeight: '600', fontSize: 13 },
  actionSupprimer: { color: '#B00020' },
  vide: { textAlign: 'center', color: '#4C5360', marginTop: 24, fontSize: 15 },
});
