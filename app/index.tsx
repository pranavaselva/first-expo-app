import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  Image, 
  FlatList, 
  ActivityIndicator, 
  SafeAreaView, 
  StatusBar 
} from 'react-native';

// --- COMPONENTS ---

// 1. PhotoCard Component
const PhotoCard = ({ photo }) => {
    const { title, url, description } = photo;
    const [imageSource, setImageSource] = useState({ uri: url });

    return (
        <View style={styles.card}>
            {/* Media (Image) */}
            <View style={styles.imageContainer}>
                <Image 
                    source={imageSource}
                    style={styles.cardImage}
                    resizeMode="cover"
                    onError={() => {
                        setImageSource({ uri: 'https://placehold.co/600x400/png?text=Image+Not+Found' });
                    }}
                />
            </View>
            
            {/* Content */}
            <View style={styles.cardContent}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                    {title}
                </Text>
                <Text style={styles.cardDescription} numberOfLines={4}>
                    {description || "No description available."}
                </Text>
            </View>
        </View>
    );
};

// 2. Loading Spinner Component
const LoadingSpinner = () => (
    <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
    </View>
);

// 3. Main App Component
export default function App() {
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const API_URL = "https://images-api.nasa.gov/search?q=moon%20surface&media_type=image";

    useEffect(() => {
        const fetchPhotos = async () => {
            try {
                setLoading(true);
                const response = await fetch(API_URL);
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const data = await response.json();
                
                const formattedPhotos = data.collection.items
                    .slice(0, 9)
                    .map((item, index) => {
                        const itemData = item.data[0];
                        const itemLinks = item.links ? item.links[0] : null;
                        
                        return {
                            // Use index as fallback ID if nasa_id is missing to prevent warnings
                            id: itemData.nasa_id || index.toString(),
                            title: itemData.title,
                            description: itemData.description,
                            url: itemLinks ? itemLinks.href : 'https://placehold.co/600x400/png?text=No+Image'
                        };
                    });

                setPhotos(formattedPhotos);
            } catch (e) {
                console.error("Fetch error:", e);
                setError("Failed to fetch data from NASA.");
            } finally {
                setLoading(false);
            }
        };

        fetchPhotos();
    }, []);

    // Render header for the list
    const renderHeader = () => (
        <View style={styles.headerContainer}>
            <Text style={styles.headerTitle}>NASA Live Gallery</Text>
            <Text style={styles.headerSubtitle}>
                Fetching live results for "Moon Surface"
            </Text>
            {error && (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#111827" />
            
            {loading ? (
                <LoadingSpinner />
            ) : (
                <FlatList
                    data={photos}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => <PhotoCard photo={item} />}
                    ListHeaderComponent={renderHeader}
                    contentContainerStyle={styles.listContent}
                    ListFooterComponent={
                        <Text style={styles.footerText}>Data provided by NASA API</Text>
                    }
                />
            )}
        </SafeAreaView>
    );
}

// --- STYLES ---
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#111827', // dark background
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 16,
    },
    // Header Styles
    headerContainer: {
        marginBottom: 24,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#60A5FA', // blue-400
        marginBottom: 8,
        textAlign: 'center',
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#9CA3AF', // gray-400
        textAlign: 'center',
    },
    // Error Styles
    errorContainer: {
        marginTop: 16,
        padding: 12,
        backgroundColor: 'rgba(127, 29, 29, 0.5)',
        borderColor: '#EF4444',
        borderWidth: 1,
        borderRadius: 8,
    },
    errorText: {
        color: '#FECACA',
        textAlign: 'center',
    },
    // Card Styles
    card: {
        backgroundColor: '#1F2937', // gray-800
        borderRadius: 12,
        marginBottom: 20,
        overflow: 'hidden',
        elevation: 5, // Shadow for Android
        shadowColor: '#000', // Shadow for iOS
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    imageContainer: {
        width: '100%',
        height: 250,
        backgroundColor: '#000',
    },
    cardImage: {
        width: '100%',
        height: '100%',
    },
    cardContent: {
        padding: 16,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 8,
    },
    cardDescription: {
        fontSize: 14,
        color: '#D1D5DB', // gray-300
        lineHeight: 20,
    },
    footerText: {
        textAlign: 'center',
        color: '#6B7280',
        marginTop: 20,
        marginBottom: 40,
    }
});