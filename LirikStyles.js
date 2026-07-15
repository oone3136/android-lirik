import { StyleSheet, Dimensions } from 'react-native';
const { width } = Dimensions.get('window');

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 20, paddingTop: 50 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { color: '#ffffff', fontSize: 22, fontWeight: 'bold' },
  hamburger: { padding: 5 },
  barBurger: { width: 25, height: 3, backgroundColor: '#fff', marginBottom: 4, borderRadius: 2 },
  
  // Card & List
  card: { backgroundColor: '#1e1e1e', padding: 18, borderRadius: 8, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTxt: { color: '#fff', fontSize: 16, fontWeight: '500' },
  btnEditSmall: { backgroundColor: '#00e676', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 4 },
  btnEditTxt: { color: '#000', fontSize: 12, fontWeight: 'bold' },
  
  // Buttons & Inputs
  btnBlue: { backgroundColor: '#2979ff', padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 15 },
  btnGreen: { backgroundColor: '#00e676', padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 15 },
  btnTxt: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  input: { backgroundColor: '#1e1e1e', color: '#fff', padding: 12, borderRadius: 8, marginBottom: 15, fontSize: 16 },
  textArea: { height: 200, textAlignVertical: 'top' },
  
  // Modal / Pop-up IG
  modalOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center', zIndex: 999 },
  modalBox: { backgroundColor: '#1e1e1e', padding: 25, borderRadius: 12, width: '80%', alignItems: 'center' },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  modalTxt: { color: '#aaa', textAlign: 'center', marginBottom: 20 },
  
  // Lyric Viewer Area (Solusi Rata Tengah & Enter)
  lyricScroll: { flex: 1, marginTop: 10 },
  lyricContent: { color: '#ffffff', textAlign: 'center', lineHeight: 28 }, // Rata tengah
  zoomRow: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginBottom: 20 },
  btnZoom: { backgroundColor: '#333', padding: 10, borderRadius: 6, width: 50, alignItems: 'center' },
  
  // Drawer Menu Samping
  drawer: { position: 'absolute', top: 0, right: 0, bottom: 0, width: width * 0.75, backgroundColor: '#1e1e1e', padding: 20, paddingTop: 50, zIndex: 100 },
  drawerCloseBtn: { alignSelf: 'flex-end', padding: 10 },
  closeTxt: { color: '#ff1744', fontSize: 20, fontWeight: 'bold' },
  menuGroup: { marginTop: 20 },
  btnMenu: { paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: '#333' },
  btnMenuTxt: { color: '#fff', fontSize: 16 }
});