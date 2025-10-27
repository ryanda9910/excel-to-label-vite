
import React, { useMemo, useRef, useState } from 'react'
import * as XLSX from 'xlsx'

type Row = Record<string, any>

const alias: Record<string, string[]> = {
  'tanggal kirim': ['tanggal kirim','tgl kirim','tanggal'],
  'nama pengirim': ['nama pengirim','pengirim','sender name'],
  'no. hp pengirim': ['no. hp pengirim','hp pengirim','telp pengirim','phone sender'],
  'alamat pengirim': ['alamat pengirim','address pengirim','sender address'],
  'nama penerima': ['nama penerima','penerima','recipient name'],
  'no. hp penerima': ['no. hp penerima','hp penerima','telp penerima','phone recipient'],
  'alamat penerima': ['alamat penerima','address penerima','recipient address'],
  'Ekspedisi': ['Ekspedisi','Ekspedisi','expedition'],
  'nomor resi': ['nomor resi','resi','tracking','awb'],
  'jenis barang': ['jenis barang','barang','item'],
  'berat (gram)': ['berat (gram)','berat','weight','gram'],
  'ongkir (rp)': ['ongkir (rp)','ongkir','shipping cost','cost'],
  'status pengiriman': ['status pengiriman','status'],
  'catatan': ['catatan','note','notes'],
}

const norm = (s:string)=> String(s||'').trim().toLowerCase().replace(/\s+/g,' ')

function buildHeaderMap(headers:string[]){
  const map: Record<string,string> = {}
  const normalized = headers.map(norm)
  Object.entries(alias).forEach(([canon, list])=>{
    for(const a of list){
      const idx = normalized.indexOf(norm(a))
      if(idx !== -1){ map[canon] = headers[idx]; break }
    }
  })
  return map
}

function App(){
  const [rows, setRows] = useState<Row[]>([])
  const [cols, setCols] = useState<number>(2)
  const [courierDefault, setCourierDefault] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const headerMap = useMemo(()=> rows[0] ? buildHeaderMap(Object.keys(rows[0])) : {}, [rows])

  const stats = rows.length ? `Memuat ${rows.length} baris. Siap dicetak.` : 'Belum ada data.'

  function pick(r:Row, key:string){
    const actual = headerMap[key]
    return actual ? (r[actual] ?? '') : ''
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>){
    const f = e.target.files?.[0]
    if(!f) return
    const reader = new FileReader()
    reader.onload = (evt)=>{
      const data = new Uint8Array(evt.target?.result as ArrayBuffer)
      const wb = XLSX.read(data, {type:'array'})
      const ws = wb.Sheets[wb.SheetNames[0]]
      const json = XLSX.utils.sheet_to_json<Row>(ws, {defval:''})
      setRows(json)
    }
    reader.readAsArrayBuffer(f)
  }

  function useSample(){
    const sample: Row[] = [
      {"Tanggal Kirim":"26-10-2025","Nama Pengirim":"Aldo Ryanda","No. HP Pengirim":"0812xxxxxxx","Alamat Pengirim":"Jakarta Selatan","Nama Penerima":"Siti Aisyah","No. HP Penerima":"0895xxxxxxx","Alamat Penerima":"Bandung Barat","Ekspedisi":"JNE Regular","Nomor Resi":"JP123456789ID","Jenis Barang":"Tas Kulit Pria","Berat (gram)":800,"Ongkir (Rp)":25000,"Status Pengiriman":"Dalam Perjalanan","Catatan":"-"},
      {"Tanggal Kirim":"26-10-2025","Nama Pengirim":"Aldo Ryanda","No. HP Pengirim":"0812xxxxxxx","Alamat Pengirim":"Jakarta Selatan","Nama Penerima":"Raka Mahendra","No. HP Penerima":"0878xxxxxxx","Alamat Penerima":"Depok","Ekspedisi":"J&T","Nomor Resi":"JNT0011223344","Jenis Barang":"Backpack Canvas","Berat (gram)":650,"Ongkir (Rp)":22000,"Status Pengiriman":"Packing","Catatan":"-"},
      {"Tanggal Kirim":"26-10-2025","Nama Pengirim":"Aldo Ryanda","No. HP Pengirim":"0812xxxxxxx","Alamat Pengirim":"Jakarta Selatan","Nama Penerima":"Nadya Putri","No. HP Penerima":"0851xxxxxxx","Alamat Penerima":"Surabaya","Ekspedisi":"SiCepat","Nomor Resi":"SC12300999","Jenis Barang":"Handbag Leather","Berat (gram)":480,"Ongkir (Rp)":27000,"Status Pengiriman":"Dalam Perjalanan","Catatan":"Fragile"}
    ]
    setRows(sample)
  }

  function toggleBorder(){
    document.querySelectorAll<HTMLElement>('.label').forEach(l=>{
      l.style.border = (l.style.border && !l.style.border.includes('dashed')) ? '1px dashed var(--border)' : '1px solid #8a99ad'
    })
  }

  function compact(){
    document.querySelectorAll<HTMLElement>('.label').forEach(l=>{
      l.style.padding = (l.style.padding === '8px') ? '12px' : '8px'
    })
  }

  return (
    <div className="wrap">
      <header>
        <h1>Excel → Label Pengiriman (2 Kolom)</h1>
        <div className="row">
          <button className="ghost" onClick={useSample}>Gunakan Sampel</button>
          <button onClick={()=>window.print()}>Print / Save PDF</button>
        </div>
      </header>

      <section className="card">
        <div className="row">
          <div>
            <label htmlFor="file">Upload Excel (.xlsx / .xls / .csv)</label><br />
            <input ref={fileRef} id="file" type="file" accept=".xlsx,.xls,.csv" onChange={onFile} />
          </div>
          <div>
            <label>Ekspedisi default</label><br />
            <input type="text" value={courierDefault} onChange={e=>setCourierDefault(e.target.value)} placeholder="Mis. JNE" />
          </div>
          <div>
            <label>Mode kolom</label><br />
            <select value={cols} onChange={e=>{
              const n = Number(e.target.value)
              setCols(n)
              const grid = document.querySelector<HTMLElement>('.grid')
              if(grid) grid.style.gridTemplateColumns = `repeat(${n},1fr)`
            }}>
              <option value={2}>2 kolom</option>
              <option value={3}>3 kolom (mini label)</option>
              <option value={1}>1 kolom (besar)</option>
            </select>
          </div>
        </div>
        <p className="hint" style={{marginTop:8}}>
          Header dikenali (boleh persis atau mirip): <i>Tanggal Kirim, Nama Pengirim, No. HP Pengirim, Alamat Pengirim, Nama Penerima, No. HP Penerima, Alamat Penerima, Ekspedisi, Nomor Resi, Jenis Barang, Berat (gram), Ongkir (Rp), Status Pengiriman, Catatan</i>.
        </p>
      </section>

      <section className="card controls" style={{marginTop:16}}>
        <div className="row">
          <button className="ghost" onClick={toggleBorder}>Toggle Border</button>
          <button className="ghost" onClick={compact}>Compact Spacing</button>
          <span className="hint">Tip: <b>Ctrl/Cmd + P</b> untuk cetak → pilih "Save as PDF" untuk unduh PDF.</span>
        </div>
      </section>

      <section style={{marginTop:16}} className="card">
        <div id="stats" className="hint">{stats}</div>
        <div id="labels" className="grid" style={{marginTop:12}}>
          {rows.map((r, idx)=>{
            const get = (k:string)=>{
              const v = (()=>{
                const actual = headerMap[k]; if(!actual) return ''
                return r[actual] ?? ''
              })()
              return String(v||'')
            }
            const pengirim = get('nama pengirim')
            const penerima = get('nama penerima')
            const hpPeng = get('no. hp pengirim')
            const hpPen  = get('no. hp penerima')
            const expedition  = get('Ekspedisi') || courierDefault
            const resi   = get('nomor resi')
            const jenis  = get('jenis barang')
            const berat  = get('berat (gram)')
            const status = get('status pengiriman')

            const valOr = (s:string, ph:string)=> s ? s : ph

            return (
              <div key={idx} className="label">
                <div className="l-h">📦 PENGIRIM</div>
                <div className="l-v">{valOr(pengirim,'(Nama pengirim)')}{"\n"}{get('alamat pengirim')}{"\n"}{hpPeng}</div>
                <div className="l-hr"/>
                <div className="l-h">🎯 PENERIMA</div>
                <div className="l-v">{valOr(penerima,'(Nama penerima)')}{"\n"}{get('alamat penerima')}{"\n"}{hpPen}</div>
                <div className="l-hr"/>
                <div className="l-v"><b>Expedition:</b> {[expedition,resi].filter(Boolean).join(' — ') || '-'}{"\n"}<b>Barang:</b> {[jenis, berat? (berat+'g'): ''].filter(Boolean).join(' • ')}{"\n"}<b>Status:</b> {status || '-'}</div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default App
