import React from 'react';
import { FlatList, View, Text, StyleSheet } from 'react-native';

type Evenement = {
  id: string;
  titre: string;
  categorie: string;
  capacite: number;
  inscrits: number;
};

type Statut = 'Complet' | 'Presque complet' | 'Ouvert';
type Mode = 'tous' | 'ateliers';

const evenements: Evenement[] = [
  { id: 'E01', titre: 'Atelier React', categorie: 'Atelier', capacite: 25, inscrits: 25 },
  { id: 'E02', titre: 'Conférence IA', categorie: 'Conférence', capacite: 70, inscrits: 52 },
  { id: 'E03', titre: 'Sécurité mobile', categorie: 'Atelier', capacite: 20, inscrits: 17 },
  { id: 'E04', titre: 'Design UI', categorie: 'Atelier', capacite: 18, inscrits: 9 },
  { id: 'E05', titre: 'Forum projets', categorie: 'Rencontre', capacite: 50, inscrits: 49 },
  { id: 'E06', titre: 'Découverte Git', categorie: 'Atelier', capacite: 24, inscrits: 24 },
];

// Changez cette valeur : 'tous' ou 'ateliers'
const mode = 'tous' as Mode;

function placesRestantes(e: Evenement): number {
  return Math.max(0, e.capacite - e.inscrits);
}

function statutEvenement(e: Evenement): Statut {
  const r = placesRestantes(e);
  if (r === 0) return 'Complet';
  if (r <= 3) return 'Presque complet';
  return 'Ouvert';
}

const total = evenements.length;
const complets = evenements.filter(e => placesRestantes(e) === 0).length;
const avecPlaces = evenements.filter(e => placesRestantes(e) > 0).length;
const totalPlaces = evenements.reduce((somme, e) => somme + placesRestantes(e), 0);
const ateliersDisponibles = evenements.filter(
  e => e.categorie === 'Atelier' && placesRestantes(e) > 0
);
const liste = mode === 'tous' ? evenements : ateliersDisponibles;

const couleurs: Record<Statut, string> = {
  'Complet': '#FFE5E5',
  'Presque complet': '#FFF0D6',
  'Ouvert': '#D6F5E7',
};

type BadgeProps = { statut: Statut };

function BadgeEtat({ statut }: BadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: couleurs[statut] }]}>
      <Text style={styles.texteBadge}>{statut}</Text>
    </View>
  );
}

type CarteProps = { evenement: Evenement };

function CarteEvenement({ evenement }: CarteProps) {
  const { titre, categorie } = evenement;
  const r = placesRestantes(evenement);
  return (
    <View style={styles.carte}>
      <View style={styles.entete}>
        <Text style={styles.titreCarte}>{titre}</Text>
        <BadgeEtat statut={statutEvenement(evenement)} />
      </View>
      <Text style={styles.info}>{categorie}</Text>
      <Text style={styles.info}>
        {r === 0 ? 'Aucune place restante' : `${r} ${r > 1 ? 'places restantes' : 'place restante'}`}
      </Text>
    </View>
  );
}

type BlocProps = { libelle: string; valeur: number };

function BlocStatistique({ libelle, valeur }: BlocProps) {
  return (
    <View style={styles.bloc}>
      <Text style={styles.valeur}>{valeur}</Text>
      <Text style={styles.libelle}>{libelle}</Text>
    </View>
  );
}

export default function App() {
  const entete = (
    <View>
      <Text style={styles.titre}>CampusAgenda</Text>
      <Text style={styles.sousTitre}>Événements du campus</Text>
      <View style={styles.statistiques}>
        <BlocStatistique libelle="Événements" valeur={total} />
        <BlocStatistique libelle="Complets" valeur={complets} />
        <BlocStatistique libelle="Avec places" valeur={avecPlaces} />
        <BlocStatistique libelle="Places restantes" valeur={totalPlaces} />
      </View>
      <Text style={styles.titreListe}>
        {mode === 'tous' ? 'Tous les événements' : 'Ateliers disponibles'}
      </Text>
    </View>
  );

  return (
    <FlatList
      style={styles.ecran}
      contentContainerStyle={styles.contenu}
      data={liste}
      keyExtractor={e => e.id}
      renderItem={({ item }) => <CarteEvenement evenement={item} />}
      ListHeaderComponent={entete}
      ListEmptyComponent={<Text style={styles.vide}>Aucun événement à afficher.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  ecran: { backgroundColor: '#F2F7FD' },
  contenu: { paddingTop: 56, paddingHorizontal: 18, paddingBottom: 30 },
  titre: { fontSize: 28, fontWeight: 'bold', color: '#00235C' },
  sousTitre: { color: '#4C5360', marginTop: 4, marginBottom: 16 },
  statistiques: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  bloc: { flexGrow: 1, flexBasis: '45%', padding: 14, borderRadius: 12, backgroundColor: '#DCEBFF' },
  valeur: { fontSize: 24, fontWeight: 'bold', color: '#00235C' },
  libelle: { color: '#3D4A5C', marginTop: 2 },
  titreListe: { fontSize: 18, fontWeight: '600', color: '#00235C', marginBottom: 10 },
  carte: {
    padding: 16, backgroundColor: '#FFFFFF', borderRadius: 12, marginBottom: 12,
    borderWidth: 1, borderColor: '#D8E6F8'
  },
  entete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  titreCarte: { fontSize: 17, fontWeight: 'bold', color: '#00235C', flexShrink: 1 },
  info: { color: '#3D4A5C', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, marginLeft: 8 },
  texteBadge: { fontSize: 12, fontWeight: 'bold', color: '#00235C' },
  vide: { textAlign: 'center', color: '#4C5360', marginTop: 24 },
});