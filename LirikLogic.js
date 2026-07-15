import AsyncStorage from '@react-native-async-storage/async-storage';

export default class LirikLogic {
  // Ambil semua data folder dan lirik
  async ambilData() {
    try {
      const data = await AsyncStorage.getItem('@data_lirik_app');
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  // Simpan data ke AsyncStorage
  async simpanData(data) {
    try {
      await AsyncStorage.setItem('@data_lirik_app', JSON.stringify(data));
    } catch (e) {
      console.error(e);
    }
  }

  // Tambah Folder Baru (Diurutkan ASC)
  async tambahFolder(namaFolder, dataLama) {
    const folderBaru = {
      id: Date.now().toString(),
      nama: namaFolder,
      listLirik: []
    };
    const dataBaru = [...dataLama, folderBaru];
    // Urutkan ASC berdasarkan nama folder
    dataBaru.sort((a, b) => a.nama.localeCompare(b.nama));
    await this.simpanData(dataBaru);
    return dataBaru;
  }

  // Tambah atau Edit Lirik di dalam Folder tertentu (Diurutkan ASC)
  async simpanLirik(folderId, lirikId, judul, isiLirik, dataLama) {
    const dataBaru = dataLama.map(folder => {
      if (folder.id === folderId) {
        let lirikList = [...folder.listLirik];
        
        if (lirikId) {
          // Mode Edit
          lirikList = lirikList.map(l => l.id === lirikId ? { ...l, judul, isi: isiLirik } : l);
        } else {
          // Mode Tambah Baru
          lirikList.push({ id: Date.now().toString(), judul, isi: isiLirik });
        }
        
        // Urutkan ASC berdasarkan judul lirik
        lirikList.sort((a, b) => a.judul.localeCompare(b.judul));
        return { ...folder, listLirik: lirikList };
      }
      return folder;
    });

    await this.simpanData(dataBaru);
    return dataBaru;
  }
  async hapusFolder(folderId, dataLama) {
        const dataBaru = dataLama.filter(folder => folder.id !== folderId);
        await this.simpanData(dataBaru);
        return dataBaru;
    }
    async hapusLirik(folderId, lirikId, dataLama) {
        const dataBaru = dataLama.map(folder => {
            if (folder.id === folderId) {
                const lirikListFiltered = folder.listLirik.filter(l => l.id !== lirikId);
                return { ...folder, listLirik: lirikListFiltered };
            }
            return folder;
        });
        await this.simpanData(dataBaru);
        return dataBaru;
    }
}