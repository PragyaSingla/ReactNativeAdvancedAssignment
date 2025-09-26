import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { ScrollView } from 'react-native';

const Grid: React.FC = () => {

    const gridItems: CardItem[] = [
        { title: "Title 1", description: "Description 1" },
        { title: "Title 2", description: "Description 2" },
        { title: "Title 3", description: "Description 3" },
        { title: "Title 4", description: "Description 4" },
        { title: "Title 5", description: "Description 5" },
        { title: "Title 6", description: "Description 6" }
    ];

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.gridContainer}>
                {gridItems.map((item) => (
                    <View key={item.title} style={styles.gridItem}>
                        <Text>{item.title}</Text>
                        <Text>{item.description}</Text>
                    </View>
                ))}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({

    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-evenly'
    },
    gridItem: {
        borderWidth: 1,
        justifyContent: 'center',
        width: '50%'
    }
});
export default Grid;