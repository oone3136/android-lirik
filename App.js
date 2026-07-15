import React, { Component } from 'react';
import { Text, View, TextInput, TouchableOpacity, FlatList, ScrollView, Animated, Dimensions, Alert, Linking } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import LirikLogic from './LirikLogic';
import styles from './LirikStyles';

const { width } = Dimensions.get('window');

export default class App extends Component {
  constructor(props) {
    super(props);
    this.logic = new LirikLogic();
    this.state = {
      screen: 'home', // 'home', 'folder_detail', 'add_folder', 'add_lyric', 'view_lyric'
      listData: [],
      showIgModal: true, 
      slideAnim: new Animated.Value(width),
      
      // Form States
      inputFolder: '',
      inputJudul: '',
      inputIsiLirik: '',
      inputSearch: '', 
      
      // Selection States
      selectedFolder: null,
      selectedLirik: null,
      fontSizeLirik: 16 
    };
  }

  async componentDidMount() {
    const data = await this.logic.ambilData();
    this.setState({ listData: data });
  }

  bukaMenu = () => Animated.timing(this.state.slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
  tutupMenu = () => Animated.timing(this.state.slideAnim, { toValue: width, duration: 250, useNativeDriver: true }).start();

  pindahHalaman = (namaHalaman, extraState = {}) => {
    this.setState({ screen: namaHalaman, ...extraState });
    this.tutupMenu();
  };

  prosesTambahFolder = async () => {
    if (!this.state.inputFolder) return Alert.alert('Eror', 'Nama folder harus diisi!');
    const dataBaru = await this.logic.tambahFolder(this.state.inputFolder, this.state.listData);
    this.setState({ listData: dataBaru, inputFolder: '', screen: 'home' });
  };

  prosesSimpanLirik = async () => {
    if (!this.state.inputJudul || !this.state.inputIsiLirik) {
      return Alert.alert('Eror', 'Judul dan isi lirik wajib diisi!');
    }
    const dataBaru = await this.logic.simpanLirik(
      this.state.selectedFolder.id,
      this.state.selectedLirik ? this.state.selectedLirik.id : null,
      this.state.inputJudul,
      this.state.inputIsiLirik,
      this.state.listData
    );
    
    const folderTerbaru = dataBaru.find(f => f.id === this.state.selectedFolder.id);
    this.setState({ 
      listData: dataBaru, 
      selectedFolder: folderTerbaru, 
      inputJudul: '', 
      inputIsiLirik: '', 
      selectedLirik: null, 
      screen: 'folder_detail' 
    });
  };

  prosesHapusFolder = (folder) => {
    // 1. Cek jika dijalankan di Web Browser
    if (typeof window !== 'undefined' && window.confirm) {
      const konfirmasi = window.confirm(`Apakah Anda yakin ingin menghapus folder "${folder.nama}"?`);
      if (konfirmasi) {
        this.logic.hapusFolder(folder.id, this.state.listData).then(dataBaru => {
          this.setState({ listData: dataBaru });
        });
      }
      return; // Stop di sini jika di web
    }

    // 2. Ini fallback jika dijalankan di HP (Android/iOS)
    Alert.alert(
      'Hapus Folder',
      `Apakah Anda yakin ingin menghapus folder "${folder.nama}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const dataBaru = await this.logic.hapusFolder(folder.id, this.state.listData);
            this.setState({ listData: dataBaru });
          }
        }
      ]
    );
  };

  prosesHapusLirik = (lirik) => {
    // 1. Cek jika dijalankan di Web Browser
    if (typeof window !== 'undefined' && window.confirm) {
      const konfirmasi = window.confirm(`Apakah Anda yakin ingin menghapus lirik "${lirik.judul}"?`);
      if (konfirmasi) {
        this.logic.hapusLirik(this.state.selectedFolder.id, lirik.id, this.state.listData).then(dataBaru => {
          const folderTerbaru = dataBaru.find(f => f.id === this.state.selectedFolder.id);
          this.setState({ listData: dataBaru, selectedFolder: folderTerbaru });
        });
      }
      return; // Stop di sini jika di web
    }

    // 2. Ini fallback jika dijalankan di HP (Android/iOS)
    Alert.alert(
      'Hapus Lirik',
      `Apakah Anda yakin ingin menghapus lirik "${lirik.judul}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const dataBaru = await this.logic.hapusLirik(this.state.selectedFolder.id, lirik.id, this.state.listData);
            const folderTerbaru = dataBaru.find(f => f.id === this.state.selectedFolder.id);
            this.setState({ listData: dataBaru, selectedFolder: folderTerbaru });
          }
        }
      ]
    );
  };

  prosesShareFolder = async (folder) => {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        return Alert.alert('Eror', 'Fitur sharing tidak didukung di HP ini.');
      }

      const payload = {
        tipe: 'FOLDER_LIRIK',
        namaFolder: folder.nama,
        listLirik: folder.listLirik
      };

      const dataString = JSON.stringify(payload);
      const namaFileAman = folder.nama.replace(/[^a-zA-Z0-9]/g, '_');
      const fileUri = `${FileSystem.documentDirectory}${namaFileAman}_folder.json`;
      
      await FileSystem.writeAsStringAsync(fileUri, dataString, { encoding: FileSystem.EncodingType.UTF8 });
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/json',
        dialogTitle: `Bagikan Folder: ${folder.nama}`
      });
    } catch (error) {
      Alert.alert('Gagal Berbagi', error.message);
    }
  };

  prosesShareLirik = async (lirik) => {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        return Alert.alert('Eror', 'Fitur sharing tidak didukung di HP ini.');
      }

      const payload = {
        tipe: 'SATU_LIRIK',
        judul: lirik.judul,
        isi: lirik.isi
      };

      const dataString = JSON.stringify(payload);
      const namaFileAman = lirik.judul.replace(/[^a-zA-Z0-9]/g, '_');
      const fileUri = `${FileSystem.documentDirectory}${namaFileAman}_lirik.json`;

      await FileSystem.writeAsStringAsync(fileUri, dataString, { encoding: FileSystem.EncodingType.UTF8 });
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/json',
        dialogTitle: `Bagikan Lirik: ${lirik.judul}`
      });
    } catch (error) {
      Alert.alert('Gagal Berbagi', error.message);
    }
  };

  bukaInstagram = () => {
    this.setState({ showIgModal: false });
    Linking.openURL('https://instagram.com/username_kamu');
  };

  render() {
    const { screen, listData, showIgModal, selectedFolder, selectedLirik, fontSizeLirik, inputSearch } = this.state;

    let semuaLirikTerfilter = [];
    if (inputSearch.trim() !== '') {
      listData.forEach(folder => {
        folder.listLirik.forEach(lirik => {
          if (lirik.judul.toLowerCase().includes(inputSearch.toLowerCase())) {
            semuaLirikTerfilter.push({ ...lirik, folderAsal: folder });
          }
        });
      });
    }

    return (
      <View style={styles.container}>
        
        {/* POPUP INSTAGRAM */}
        {showIgModal && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>Hello Developer! 👋</Text>
              <Text style={styles.modalTxt}>Dukung saya dengan cara follow Instagram ya untuk update fitur keren lainnya!</Text>
              <TouchableOpacity style={[styles.btnBlue, { width: '100%' }]} onPress={this.bukaInstagram}>
                <Text style={styles.btnTxt}>📸 Follow IG</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => this.setState({ showIgModal: false })}>
                <Text style={{ color: '#ff1744', marginTop: 5 }}>Nanti Saja / Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* HEADER UTAMA */}
        <View style={styles.headerRow}>
          <Text style={styles.title}>
            {screen === 'home' && (inputSearch ? 'Hasil Pencarian' : 'Koleksi Folder')}
            {screen === 'folder_detail' && selectedFolder?.nama}
            {screen === 'add_folder' && 'Buat Folder Baru'}
            {screen === 'add_lyric' && (selectedLirik ? 'Edit Lirik' : 'Tambah Lirik Baru')}
            {screen === 'view_lyric' && selectedLirik?.judul}
          </Text>
          <TouchableOpacity style={styles.hamburger} onPress={this.bukaMenu}>
            <View style={styles.barBurger} />
            <View style={styles.barBurger} />
            <View style={styles.barBurger} />
          </TouchableOpacity>
        </View>

        {/* 1. DASHBOARD UTAMA (HOME) */}
        {screen === 'home' && (
          <View style={{ flex: 1 }}>
            <TextInput 
              style={[styles.input, { marginBottom: 15, borderColor: '#333', borderWidth: 1 }]} 
              placeholder="🔍 Cari judul lagu dari semua lirik..." 
              placeholderTextColor="#666" 
              value={inputSearch}
              onChangeText={(txt) => this.setState({ inputSearch: txt })} 
            />

            {inputSearch.trim() !== '' ? (
              <FlatList
                data={semuaLirikTerfilter}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={<Text style={{ color: '#666', textAlign: 'center', marginTop: 20 }}>Lirik tidak ditemukan...</Text>}
                renderItem={({ item }) => (
                  <TouchableOpacity 
                    style={styles.card} 
                    onPress={() => this.setState({ screen: 'view_lyric', selectedLirik: item, selectedFolder: item.folderAsal })}
                  >
                    <View>
                      <Text style={styles.cardTxt}>🎵 {item.judul}</Text>
                      <Text style={{ color: '#666', fontSize: 12, marginTop: 2 }}>Folder: {item.folderAsal.nama}</Text>
                    </View>
                  </TouchableOpacity>
                )}
              />
            ) : (
              <View style={{ flex: 1 }}>
                <TouchableOpacity style={styles.btnBlue} onPress={() => this.pindahHalaman('add_folder')}>
                  <Text style={styles.btnTxt}>➕ ADD FOLDER</Text>
                </TouchableOpacity>
                <FlatList
                  data={listData}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <View style={[styles.card, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
                      <TouchableOpacity style={{ flex: 1 }} onPress={() => this.setState({ screen: 'folder_detail', selectedFolder: item })}>
                        <Text style={styles.cardTxt}>📁 {item.nama}</Text>
                        <Text style={{ color: '#666' }}>{item.listLirik.length} Lirik</Text>
                      </TouchableOpacity>
                      
                      <View style={{ flexDirection: 'row', gap: 6 }}>
                        {/* JIKA FOLDER KOSONG (0 LIRIK): TAMPILKAN TOMBOL HAPUS */}
                        {item.listLirik.length === 0 && (
                          <TouchableOpacity 
                            style={{ backgroundColor: '#ff1744', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 }}
                            onPress={() => this.prosesHapusFolder(item)}
                          >
                            <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>🗑️ Hapus</Text>
                          </TouchableOpacity>
                        )}

                        <TouchableOpacity 
                          style={{ backgroundColor: '#2979ff', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 }}
                          onPress={() => this.prosesShareFolder(item)}
                        >
                          <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>📢 Share</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                />
              </View>
            )}
          </View>
        )}

        {/* 2. HALAMAN TAMBAH FOLDER */}
        {screen === 'add_folder' && (
          <View>
            <TouchableOpacity style={[styles.btnZoom, { width: 100, marginBottom: 15 }]} onPress={() => this.setState({ screen: 'home' })}>
              <Text style={{ color: '#fff' }}>⬅️ Kembali</Text>
            </TouchableOpacity>
            <TextInput style={styles.input} placeholder="Nama Folder" placeholderTextColor="#666" value={this.state.inputFolder} onChangeText={(txt) => this.setState({ inputFolder: txt })} />
            <TouchableOpacity style={styles.btnGreen} onPress={this.prosesTambahFolder}>
              <Text style={styles.btnTxt}>SIMPAN FOLDER</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 3. LIST JUDUL LIRIK DALAM FOLDER */}
        {screen === 'folder_detail' && (
          <View style={{ flex: 1 }}>
            <TouchableOpacity style={[styles.btnZoom, { width: 100, marginBottom: 15 }]} onPress={() => this.setState({ screen: 'home', inputSearch: '' })}>
              <Text style={{ color: '#fff' }}>⬅️ Kembali</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btnBlue} onPress={() => this.pindahHalaman('add_lyric', { selectedLirik: null, inputJudul: '', inputIsiLirik: '' })}>
              <Text style={styles.btnTxt}>➕ ADD LYRIC</Text>
            </TouchableOpacity>

            <FlatList
              data={selectedFolder?.listLirik}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={<Text style={{ color: '#666', textAlign: 'center', marginTop: 20 }}>Belum ada lirik di folder ini...</Text>}
              renderItem={({ item }) => (
                <View style={styles.card}>
                  <TouchableOpacity style={{ flex: 1 }} onPress={() => this.setState({ screen: 'view_lyric', selectedLirik: item })}>
                    <Text style={styles.cardTxt}>🎵 {item.judul}</Text>
                  </TouchableOpacity>
                  
                  {/* AKSI EDIT & HAPUS LIRIK */}
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <TouchableOpacity style={styles.btnEditSmall} onPress={() => this.setState({ screen: 'add_lyric', selectedLirik: item, inputJudul: item.judul, inputIsiLirik: item.isi })}>
                      <Text style={styles.btnEditTxt}>✏️ Edit</Text>
                    </TouchableOpacity>
                    
                    {/* BUTTON HAPUS LIRIK */}
                    <TouchableOpacity 
                      style={[styles.btnEditSmall, { backgroundColor: '#ff1744' }]} 
                      onPress={() => this.prosesHapusLirik(item)}
                    >
                      <Text style={[styles.btnEditTxt, { color: '#fff' }]}>🗑️ Hapus</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            />
          </View>
        )}

        {/* 4. FORM INPUT / EDIT LIRIK */}
        {screen === 'add_lyric' && (
          <View>
            <TouchableOpacity style={[styles.btnZoom, { width: 100, marginBottom: 15 }]} onPress={() => this.setState({ screen: 'folder_detail' })}>
              <Text style={{ color: '#fff' }}>⬅️ Kembali</Text>
            </TouchableOpacity>
            <TextInput style={styles.input} placeholder="Judul Lagu" placeholderTextColor="#666" value={this.state.inputJudul} onChangeText={(txt) => this.setState({ inputJudul: txt })} />
            <TextInput style={[styles.input, styles.textArea]} placeholder="Ketik lirik di sini..." placeholderTextColor="#666" multiline={true} value={this.state.inputIsiLirik} onChangeText={(txt) => this.setState({ inputIsiLirik: txt })} />
            <TouchableOpacity style={styles.btnGreen} onPress={this.prosesSimpanLirik}>
              <Text style={styles.btnTxt}>SIMPAN LIRIK</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 5. LIHAT LIRIK + FITUR ZOOM & SHARE LIRIK */}
        {screen === 'view_lyric' && (
          <View style={{ flex: 1 }}>
            <View style={[styles.zoomRow, { justifyContent: 'space-between', alignItems: 'center' }]}>
              <TouchableOpacity style={[styles.btnZoom, { width: 100 }]} onPress={() => this.setState({ screen: 'folder_detail' })}>
                <Text style={{ color: '#fff' }}>⬅️ Kembali</Text>
              </TouchableOpacity>
              
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity 
                  style={[styles.btnZoom, { backgroundColor: '#00e676' }]} 
                  onPress={() => this.prosesShareLirik(selectedLirik)}
                >
                  <Text style={styles.btnTxt}>📢 Share</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.btnZoom} onPress={() => this.setState({ fontSizeLirik: fontSizeLirik - 2 })}>
                  <Text style={styles.btnTxt}>A-</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnZoom} onPress={() => this.setState({ fontSizeLirik: fontSizeLirik + 2 })}>
                  <Text style={styles.btnTxt}>A+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView style={styles.lyricScroll}>
              <Text style={[styles.lyricContent, { fontSize: fontSizeLirik }]}>
                {selectedLirik?.isi}
              </Text>
            </ScrollView>
          </View>
        )}

        {/* MENU DRAWER */}
        <Animated.View style={[styles.drawer, { transform: [{ translateX: this.state.slideAnim }] }]}>
          <TouchableOpacity style={styles.drawerCloseBtn} onPress={this.tutupMenu}>
            <Text style={styles.closeTxt}>X</Text>
          </TouchableOpacity>
          <ScrollView style={styles.menuGroup}>
            <TouchableOpacity style={styles.btnMenu} onPress={() => this.pindahHalaman('home', { inputSearch: '' })}>
              <Text style={[styles.btnMenuTxt, { fontWeight: 'bold', color: '#2979ff' }]}>🏠 Home</Text>
            </TouchableOpacity>
            <Text style={{ color: '#555', marginTop: 15, marginBottom: 5, fontSize: 12, fontWeight: 'bold' }}>DAFTAR FOLDER</Text>
            {listData.map((folder) => (
              <TouchableOpacity key={folder.id} style={styles.btnMenu} onPress={() => this.pindahHalaman('folder_detail', { selectedFolder: folder, inputSearch: '' })}>
                <Text style={styles.btnMenuTxt}>📁 {folder.nama}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

      </View>
    );
  }
}