export interface Yard {
  region: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export interface Customer {
  code: string;
  name: string;
  location: string;
  lat: number;
  lng: number;
}

export interface Truck {
  type: '6-wheel' | '10-wheel';
  capacity: number; // จำนวนก้อนที่บรรทุกได้
  costPerKm: number; // ค่าขนส่งต่อกิโลเมตร (บาท)
  fuelCostPerKm: number; // ค่าน้ำมันต่อกิโลเมตร
  driverCost: number; // ค่าแรงคนขับต่อวัน
}

export interface Product {
  type: 'PAPER' | 'PET' | 'HDPE' | 'UBC' | 'BOTTLE';
  unit: 'kg' | 'bale' | 'piece';
  weightPerBale?: number; // น้ำหนักต่อก้อน (kg)
  dimensions?: {
    width: number; // ซม.
    length: number; // ซม.
    height: number; // ซม.
  };
}

export const YARDS_MASTER: Yard[] = [
  { region: "ภาคเบียร์", name: "โรงงานเศษแก้วบางบาล", address: "พระนครศรีอยุธยา", lat: 14.33616, lng: 100.47968 },
  { region: "ภาคเบียร์", name: "จุดรับซื้อเมืองนครสวรรค์ 2", address: "นครสวรรค์", lat: 15.63689, lng: 100.12873 },
  { region: "ภาคเบียร์", name: "ลานกำแพงเพชร", address: "กำแพงเพชร", lat: 16.17864, lng: 99.73326 },
  { region: "ภาคเบียร์", name: "ลานบางบาล", address: "อยุธยา", lat: 14.32986, lng: 100.47799 },
  { region: "ภาคเบียร์", name: "ลานวังน้อย", address: "อยุธยา", lat: 14.18774, lng: 100.6339 },
  { region: "ภาคเบียร์", name: "ลานสีมาธุรกิจ", address: "นครสวรรค์", lat: 15.93761, lng: 99.94671 },
  { region: "ภาคเหนือ", name: "จุดรับซื้อเมืองลำพูน", address: "ลำพูน", lat: 18.64271, lng: 99.05027 },
  { region: "ภาคเหนือ", name: "ลานธนภักดี", address: "เชียงใหม่", lat: 19.04388, lng: 98.96674 },
  { region: "ภาคเหนือ", name: "ลานมงคลสมัย", address: "อุตรดิตถ์", lat: 17.64006, lng: 100.2385 },
  { region: "ภาคใต้", name: "จุดรับซื้อเมืองภูเก็ต", address: "ภูเก็ต", lat: 7.99312, lng: 98.36943 },
  { region: "ภาคใต้", name: "ลานนทีชัย", address: "สุราษฎร์ธานี", lat: 9.08716, lng: 99.17357 },
  { region: "ภาคตะวันตก", name: "โกดังวังขนาย", address: "กาญจนบุรี", lat: 13.95321, lng: 99.65422 },
  { region: "ภาคตะวันตก", name: "จุดรับซื้อเมืองนครปฐม", address: "นครปฐม", lat: 13.8122, lng: 100.07596 },
  { region: "ภาคตะวันตก", name: "ลานแสงโสม", address: "นครปฐม", lat: 13.80447, lng: 100.2476 },
  { region: "ภาคตะวันตก", name: "ลานกาญจนสิงขร", address: "กาญจนบุรี", lat: 14.08503, lng: 99.49957 },
  { region: "ภาคตะวันตก", name: "ลานยูไนเต็ดฯ", address: "นครปฐม", lat: 13.79662, lng: 100.18958 },
  { region: "ภาคตะวันตก", name: "ลานสุรากระทิงแดง", address: "สมุทรสาคร", lat: 13.65303, lng: 100.28847 },
  { region: "ภาคตะวันตก", name: "ลานหลักชัยค้าสุรา", address: "ราชบุรี", lat: 13.59308, lng: 99.80441 },
  { region: "ภาคตะวันออก", name: "จุดรับซื้อบางพลี", address: "สมุทรปราการ", lat: 13.59385, lng: 100.80435 },
  { region: "ภาคตะวันออก", name: "ลานบางยี่ขัน", address: "ปทุมธานี", lat: 13.95288, lng: 100.49976 },
  { region: "ภาคตะวันออก", name: "จุดรับซื้อบ้านบึง", address: "ชลบุรี", lat: 13.60917, lng: 100.79854 },
  { region: "ภาคตะวันออก", name: "จุดรับซื้อกรุงเทพ", address: "กรุงเทพฯ", lat: 13.69784, lng: 100.48059 },
  { region: "ภาคตะวันออก", name: "ลานเฟื่องฟูอนันต์", address: "ปราจีนบุรี", lat: 13.96075, lng: 101.56947 },
  { region: "ภาคอีสานบน", name: "จุดรับซื้อขอนแก่น", address: "ขอนแก่น", lat: 16.34200, lng: 102.83575 },
  { region: "ภาคอีสานบน", name: "ลานเทพอรุโณทัย", address: "หนองคาย", lat: 17.92127, lng: 102.80889 },
  { region: "ภาคอีสานบน", name: "ลานแก่นขวัญ", address: "ขอนแก่น", lat: 16.73728, lng: 102.8184 },
  { region: "ภาคอีสานล่าง", name: "โรงงานเศษแก้วโคราช", address: "นครราชสีมา", lat: 15.08781, lng: 102.20054 },
  { region: "ภาคอีสานล่าง", name: "จุดรับซื้อโคราช", address: "นครราชสีมา", lat: 15.08781, lng: 102.20054 },
  { region: "ภาคอีสานล่าง", name: "จุดรับซื้อวารินฯ", address: "อุบลราชธานี", lat: 15.19291, lng: 104.82494 },
  { region: "ภาคอีสานล่าง", name: "ลานเอส.เอส. การสุรา", address: "อุบลราชธานี", lat: 15.23868, lng: 105.15134 },
  { region: "ภาคอีสานล่าง", name: "ลานอธิมาตร", address: "บุรีรัมย์", lat: 15.30207, lng: 103.24892 },
];

export const CUSTOMERS_MASTER: Customer[] = [
  { code: "1015210", name: "ปัญจพล พัลพ์ อินดัสตรี้", location: "14.26056, 100.47084", lat: 14.26056, lng: 100.47084 },
  { code: "1010570", name: "สยามคราฟท์อุตสาหกรรม", location: "13.95558, 99.71016", lat: 13.95558, lng: 99.71016 },
  { code: "1011549", name: "เอเซียคราฟท์เปเปอร์", location: "13.54801, 100.24543", lat: 13.54801, lng: 100.24543 },
  { code: "1011022", name: "เอลีท คราฟท์ เปเปอร์", location: "13.64530, 100.39653", lat: 13.64530, lng: 100.39653 },
  { code: "1012131", name: "พี พี ซอร์ทติ้ง", location: "13.97478, 100.74724", lat: 13.97478, lng: 100.74724 },
  { code: "T000000", name: "ก้าวดี พาณิชย์", location: "13.78881, 100.63464", lat: 13.78881, lng: 100.63464 },
  { code: "1011862", name: "ยูไนเต็ด เปเปอร์", location: "13.85066, 100.52964", lat: 13.85066, lng: 100.52964 },
  { code: "1011840", name: "ไทยเปเปอร์มิลล์", location: "12.90172, 101.31851", lat: 12.90172, lng: 101.31851 },
  { code: "1011995", name: "ปัญจพลไฟเบอร์คอนเทนเนอร์", location: "13.72009, 100.55300", lat: 13.72009, lng: 100.55300 },
  { code: "1010568", name: "ไทยเคนเปเปอร์", location: "13.95017, 101.81430", lat: 13.95017, lng: 101.81430 },
  { code: "1010569", name: "สยามคราฟท์อุตสาหกรรม", location: "13.85483, 99.84711", lat: 13.85483, lng: 99.84711 },
];

export const TRUCKS_MASTER: Truck[] = [
  {
    type: '6-wheel',
    capacity: 200, // จำนวนก้อนที่บรรทุกได้
    costPerKm: 8, // ค่าขนส่งต่อกิโลเมตร (บาท)
    fuelCostPerKm: 3,
    driverCost: 1500, // ค่าแรงคนขับต่อวัน
  },
  {
    type: '10-wheel',
    capacity: 400, // จำนวนก้อนที่บรรทุกได้
    costPerKm: 12, // ค่าขนส่งต่อกิโลเมตร (บาท)
    fuelCostPerKm: 5,
    driverCost: 2000, // ค่าแรงคนขับต่อวัน
  },
];

// ค่าจ้างผู้รับเหมาภายนอก (สูงกว่ารถลาน)
export const EXTERNAL_CONTRACTOR_COST = {
  '6-wheel': {
    costPerKm: 12, // สูงกว่า 50%
    fuelCostPerKm: 0, // ไม่ต้องจ่ายน้ำมัน
    driverCost: 0, // ไม่ต้องจ่ายค่าแรง
  },
  '10-wheel': {
    costPerKm: 18, // สูงกว่า 50%
    fuelCostPerKm: 0,
    driverCost: 0,
  },
};

// ข้อมูลการอัดก้อน
export const BALING_MACHINES = {
  '100-ton': {
    weightPerBale: 1200, // kg/bale
  },
  '60-ton': {
    weightPerBale: 800, // kg/bale
  },
  '60-ton-vertical': {
    weightPerBale: 650, // kg/bale
  },
};

// น้ำหนักมาตรฐานสำหรับแปลง kg เป็นก้อน
export const STANDARD_WEIGHT_PER_BALE = 1000; // kg/bale (ค่าเฉลี่ย)

