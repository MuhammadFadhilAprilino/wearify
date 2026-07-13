export const seed = {
  users: [
    { name: 'Zahra Owner', email: 'owner@wearify.test', password: 'password', role: 'admin', active: true },
    { name: 'Ino aja', pin: '1234', role: 'kasir', active: true },
    { name: 'Daffa Saputra', pin: '2203', role: 'kasir', active: true },
    { name: 'Saskia Karneza', pin: '0000', role: 'kasir', active: true },
    { name: 'Naufal Ahmad', pin: '9999', role: 'kasir', active: true },
  ],
  settings: {
    name: 'Wearify Store',
    phone: '0812-3456-7890',
    address: 'Jl. Fashion UMKM No. 17, Yogyakarta',
    returnLimitDays: 7,
    bestSellerThreshold: 10,
  },
  categories: [
    { name: 'Atasan', gender: 'Pria' },
    { name: 'Bawahan', gender: 'Wanita' },
    { name: 'Dress', gender: 'Wanita' },
    { name: 'Outer', gender: 'Wanita' },
    { name: 'Aksesori', gender: 'Wanita' },
  ],
  products: [
    { sku: 'DRS-1001', name: 'Dress Linen Cream', category: 'Dress', gender: 'Wanita', colors: ['Cream'], sizes: ['S', 'M', 'L'], price: 185000, stock: 18, minStock: 5, active: true, sold: 34 },
    { sku: 'BLZ-1102', name: 'Blazer Oversize Hitam', category: 'Outer', gender: 'Wanita', colors: ['Hitam'], sizes: ['M', 'L', 'XL'], price: 245000, stock: 7, minStock: 6, active: true, sold: 22 },
    { sku: 'KMT-2201', name: 'Kemeja Rayon Sage', category: 'Atasan', gender: 'Pria', colors: ['Sage'], sizes: ['M', 'L', 'XL'], price: 129000, stock: 3, minStock: 8, active: true, sold: 41 },
    { sku: 'JNS-3311', name: 'Jeans Highwaist Blue', category: 'Bawahan', gender: 'Wanita', colors: ['Biru'], sizes: ['28', '30', '32'], price: 199000, stock: 12, minStock: 5, active: true, sold: 28 },
    { sku: 'TSH-5041', name: 'T-Shirt Basic White', category: 'Atasan', gender: 'Pria', colors: ['Putih'], sizes: ['S', 'M', 'L', 'XL'], price: 79000, stock: 0, minStock: 10, active: true, sold: 65 },
    { sku: 'SKT-7290', name: 'Rok Plisket Mocca', category: 'Bawahan', gender: 'Wanita', colors: ['Mocca'], sizes: ['S', 'M', 'L'], price: 149000, stock: 9, minStock: 5, active: true, sold: 19 },
    { sku: 'BAG-8881', name: 'Mini Sling Bag Tan', category: 'Aksesori', gender: 'Wanita', colors: ['Tan'], sizes: ['All Size'], price: 99000, stock: 14, minStock: 4, active: true, sold: 25 },
    { sku: 'CRD-4210', name: 'Cardigan Knit Navy', category: 'Outer', gender: 'Wanita', colors: ['Navy'], sizes: ['M', 'L'], price: 175000, stock: 4, minStock: 6, active: false, sold: 9 },
  ],
};
