import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, SafeAreaView} from 'react-native';

const cards = [
  { title: "Title 1", description: "Description 1" }, 
    { title: "Title 2", description: "Description 2" }, 
    { title: "Title 3", description: "Description 3" },
    { title: "Title 4", description: "Description 4" },
    { title: "Title 5", description: "Description 5" },
    { title: "Title 6", description: "Description 6" }
];

const CardGrid = () => {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {cards.map((card, index) => (
        <View key={index} style={styles.card}>
          <Text style={styles.title}>{card.title}</Text>
          <Text style={styles.description}>{card.description}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

const screenWidth = Dimensions.get('window').width;
const cardWidth = screenWidth / 2 - 20;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    padding: 10,
  },
  card: {
    width: cardWidth,
    backgroundColor: '#f0f0f0',
    padding: 15,
    margin: 5,
    borderRadius: 10,
    elevation: 3,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  description: {
    fontSize: 14,
    color: '#555',
  },
});

export default CardGrid;
