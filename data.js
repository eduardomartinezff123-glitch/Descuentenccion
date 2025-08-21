// data.js — datos de demostración completos
export const DATA = {
  categorias: [
    {
      id: "zapaterias",
      nombre: "Zapaterías",
      tiendas: [
        {
          id: "los-pasos",
          nombre: "Zapatería Los Pasos",
          logoTexto: "ZP",
          brand: { primary: "#f59e0b", secondary: "#fbbf24" },
          direccion: "Av. Universidad 100, Atlautla, Méx.",
          mapsQuery: "Zapatería Los Pasos Atlautla",
          web: "https://ejemplo-zapateria.com",
          contacto: {
            telefono: "55 1234 5678",
            whatsapp: "55 1234 5678",
            instagram: "https://instagram.com/los-pasos",
            facebook: "https://facebook.com/los-pasos"
          },
          horarios: {
            Lunes: "10:00–19:00",
            Martes: "10:00–19:00",
            Miércoles: "10:00–19:00",
            Jueves: "10:00–19:00",
            Viernes: "10:00–20:00",
            Sábado: "10:00–18:00",
            Domingo: "Cerrado"
          },
          flags: { entregaDomicilio: true, aceptaTarjeta: true, estacionamiento: false },
          productos: [
            { nombre: "Zapato formal",    precio: 899,  descuento: 699,  tags:["cuero","hombre"], destacado:true },
            { nombre: "Tenis deportivos", precio: 1199, descuento: 949,  tags:["running","unisex"] },
            { nombre: "Sandalia casual",  precio: 499,  descuento: 429,  tags:["dama","verano"] }
          ]
        },
        {
          id: "calzado-speedy",
          nombre: "Calzado Speedy",
          logoTexto: "CS",
          brand: { primary: "#22c55e", secondary: "#4ade80" },
          direccion: "Av. Independencia 45, Atlautla, Méx.",
          web: "https://ejemplo-speedy.com",
          contacto: {
            telefono: "55 9876 5432",
            whatsapp: "55 9876 5432",
            instagram: "https://instagram.com/calzado-speedy"
          },
          horarios: {
            Lunes: "9:30–19:00",
            Martes: "9:30–19:00",
            Miércoles: "9:30–19:00",
            Jueves: "9:30–19:00",
            Viernes: "9:30–20:00",
            Sábado: "10:00–18:00",
            Domingo: "Cerrado"
          },
          flags: { entregaDomicilio: false, aceptaTarjeta: true, estacionamiento: true },
          productos: [
            { nombre: "Tenis para correr", precio: 1499, descuento: 1199, tags:["running"], destacado:true },
            { nombre: "Tacos de fútbol",   precio: 1599, descuento: 1350, tags:["fútbol"] }
          ]
        }
      ]
    },
    {
      id: "alimentos-bebidas",
      nombre: "Alimentos y Bebidas",
      tiendas: [
        {
          id: "cafeteria-sabor",
          nombre: "Cafetería El Sabor",
          logoTexto: "CS",
          brand: { primary: "#ec4899", secondary: "#f472b6" },
          direccion: "Calle Palma 12, Atlautla, Méx.",
          web: "https://ejemplo-cafeteria.com",
          contacto: { telefono: "55 2222 3333", whatsapp: "55 2222 3333", instagram: "https://instagram.com/cafeteria-sabor" },
          horarios: {
            Lunes: "7:30–20:00",
            Martes: "7:30–20:00",
            Miércoles: "7:30–20:00",
            Jueves: "7:30–20:00",
            Viernes: "7:30–21:00",
            Sábado: "8:00–18:00",
            Domingo: "Cerrado"
          },
          flags: { entregaDomicilio: true, aceptaTarjeta: true, estacionamiento: false },
          productos: [
            { nombre: "Café americano 12oz", precio: 28, descuento: 20, tags:["bebida"], destacado:true },
            { nombre: "Sándwich de pollo",   precio: 55, descuento: 42, tags:["combo"] },
            { nombre: "Chilaquiles rojos",   precio: 70, descuento: 55, tags:["desayuno"] }
          ]
        },
        {
          id: "tortas-abundancia",
          nombre: "Tortas La Abundancia",
          logoTexto: "TA",
          brand: { primary: "#f97316", secondary: "#fb923c" },
          direccion: "Mercado Municipal, Local 7, Atlautla, Méx.",
          web: "https://ejemplo-tortas.com",
          contacto: { telefono: "55 3333 4444", whatsapp: "55 3333 4444", facebook: "https://facebook.com/tortas-abundancia" },
          horarios: {
            Lunes: "9:00–19:00",
            Martes: "9:00–19:00",
            Miércoles: "9:00–19:00",
            Jueves: "9:00–19:00",
            Viernes: "9:00–20:00",
            Sábado: "9:00–17:00",
            Domingo: "Cerrado"
          },
          flags: { entregaDomicilio: true, aceptaTarjeta: false, estacionamiento: false },
          productos: [
            { nombre: "Torta cubana",       precio: 60, descuento: 48, tags:["grande"] },
            { nombre: "Torta milanesa",     precio: 55, descuento: 44, tags:["popular"], destacado:true },
            { nombre: "Agua fresca 500ml",  precio: 18, descuento: 14, tags:["bebida"] }
          ]
        }
      ]
    },
    {
      id: "papelerias",
      nombre: "Papelerías",
      tiendas: [
        {
          id: "papeleria-estudiantil",
          nombre: "Papelería Estudiantil",
          logoTexto: "PE",
          brand: { primary: "#06b6d4", secondary: "#22d3ee" },
          direccion: "C.C. Universitario, Local 2, Atlautla, Méx.",
          web: "https://ejemplo-papeleria.com",
          contacto: { telefono: "55 1111 2222", whatsapp: "55 1111 2222" },
          horarios: {
            Lunes: "9:00–19:30",
            Martes: "9:00–19:30",
            Miércoles: "9:00–19:30",
            Jueves: "9:00–19:30",
            Viernes: "9:00–19:30",
            Sábado: "10:00–17:00",
            Domingo: "Cerrado"
          },
          flags: { entregaDomicilio: false, aceptaTarjeta: true, estacionamiento: true },
          productos: [
            { nombre: "Cuaderno profesional", precio: 45, descuento: 36, tags:["útiles"], destacado:true },
            { nombre: "Pluma gel",            precio: 18, descuento: 14, tags:["útiles"] },
            { nombre: "Mochila escolar",      precio: 399, descuento: 329, tags:["mochilas"] }
          ]
        },
        {
          id: "libreria-central",
          nombre: "Librería Central",
          logoTexto: "LC",
          brand: { primary: "#10b981", secondary: "#34d399" },
          direccion: "Av. Juárez 210, Atlautla, Méx.",
          web: "https://ejemplo-libreria.com",
          contacto: { telefono: "55 8888 9999" },
          horarios: {
            Lunes: "10:00–19:00",
            Martes: "10:00–19:00",
            Miércoles: "10:00–19:00",
            Jueves: "10:00–19:00",
            Viernes: "10:00–20:00",
            Sábado: "10:00–16:00",
            Domingo: "Cerrado"
          },
          flags: { entregaDomicilio: false, aceptaTarjeta: true, estacionamiento: false },
          productos: [
            { nombre: "Libro de cálculo",  precio: 260, descuento: 210, tags:["libros"] },
            { nombre: "Paquete 100 hojas", precio: 30,  descuento: 22,  tags:["papel"] },
            { nombre: "Memoria USB 32GB",  precio: 139, descuento: 109, tags:["tecnología"], destacado:true }
          ]
        }
      ]
    },
    {
      id: "ropa",
      nombre: "Ropa y Boutique",
      tiendas: [
        {
          id: "boutique-moda",
          nombre: "Boutique La Moda",
          logoTexto: "BM",
          brand: { primary: "#a855f7", secondary: "#c084fc" },
          direccion: "Plaza Central, Local 5, Atlautla, Méx.",
          web: "https://ejemplo-boutique.com",
          contacto: { telefono: "55 1212 3434", instagram: "https://instagram.com/boutique-moda" },
          horarios: {
            Lunes: "11:00–20:00",
            Martes: "11:00–20:00",
            Miércoles: "11:00–20:00",
            Jueves: "11:00–20:00",
            Viernes: "11:00–21:00",
            Sábado: "11:00–18:00",
            Domingo: "Cerrado"
          },
          flags: { entregaDomicilio: true, aceptaTarjeta: true, estacionamiento: false },
          productos: [
            { nombre: "Playera unisex",    precio: 249, descuento: 199, tags:["básicos"], destacado:true },
            { nombre: "Jeans mezclilla",   precio: 449, descuento: 359, tags:["denim"] },
            { nombre: "Gorra deportiva",   precio: 149, descuento: 119, tags:["accesorios"] }
          ]
        },
        {
          id: "sportline",
          nombre: "SportLine",
          logoTexto: "SL",
          brand: { primary: "#ef4444", secondary: "#f87171" },
          direccion: "Plaza Central, Local 6, Atlautla, Méx.",
          web: "https://ejemplo-sportline.com",
          contacto: { telefono: "55 5656 7878", instagram: "https://instagram.com/sportline" },
          horarios: {
            Lunes: "10:00–20:00",
            Martes: "10:00–20:00",
            Miércoles: "10:00–20:00",
            Jueves: "10:00–20:00",
            Viernes: "10:00–21:00",
            Sábado: "10:00–18:00",
            Domingo: "Cerrado"
          },
          flags: { entregaDomicilio: false, aceptaTarjeta: true, estacionamiento: true },
          productos: [
            { nombre: "Sudadera deportiva", precio: 399, descuento: 319, tags:["sudaderas"] },
            { nombre: "Jersey fútbol",      precio: 499, descuento: 419, tags:["fútbol"], destacado:true },
            { nombre: "Short deportivo",    precio: 199, descuento: 159, tags:["shorts"] }
          ]
        }
      ]
    }
  ]
};
