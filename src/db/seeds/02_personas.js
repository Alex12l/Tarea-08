// Semilla 02: 30 trabajadores de ejemplo
exports.seed = async (knex) => {
  // Limpia los votos antes de eliminar personas
  await knex('votos').del()
  await knex('personas').del()

  await knex('personas').insert([
    { id: 1, dni: '70000001', apellidos: 'García López', nombres: 'Carlos Alberto', genero: 'MASCULINO', fecha_nacimiento: '1995-04-12', tipo_contrato: 'DIRECTO' },
    { id: 2, dni: '70000002', apellidos: 'Torres Ruiz', nombres: 'María Fernanda', genero: 'FEMENINO', fecha_nacimiento: '1998-07-21', tipo_contrato: 'DIRECTO' },
    { id: 3, dni: '70000003', apellidos: 'Ramírez Soto', nombres: 'José Miguel', genero: 'MASCULINO', fecha_nacimiento: '1992-02-15', tipo_contrato: 'TERCERO' },
    { id: 4, dni: '70000004', apellidos: 'Flores Díaz', nombres: 'Ana Lucía', genero: 'FEMENINO', fecha_nacimiento: '1997-11-03', tipo_contrato: 'DIRECTO' },
    { id: 5, dni: '70000005', apellidos: 'Castro Vega', nombres: 'Luis Enrique', genero: 'MASCULINO', fecha_nacimiento: '1990-06-18', tipo_contrato: 'TERCERO' },
    { id: 6, dni: '70000006', apellidos: 'Mendoza Rojas', nombres: 'Rosa Elena', genero: 'FEMENINO', fecha_nacimiento: '1996-09-25', tipo_contrato: 'DIRECTO' },
    { id: 7, dni: '70000007', apellidos: 'Herrera Cruz', nombres: 'Pedro Antonio', genero: 'MASCULINO', fecha_nacimiento: '1994-01-10', tipo_contrato: 'DIRECTO' },
    { id: 8, dni: '70000008', apellidos: 'Vargas León', nombres: 'Claudia Isabel', genero: 'FEMENINO', fecha_nacimiento: '1999-03-14', tipo_contrato: 'TERCERO' },
    { id: 9, dni: '70000009', apellidos: 'Ramos Silva', nombres: 'Miguel Ángel', genero: 'MASCULINO', fecha_nacimiento: '1991-08-30', tipo_contrato: 'DIRECTO' },
    { id: 10, dni: '70000010', apellidos: 'Paredes Luna', nombres: 'Daniela Sofía', genero: 'FEMENINO', fecha_nacimiento: '1995-12-05', tipo_contrato: 'DIRECTO' },
    { id: 11, dni: '70000011', apellidos: 'Medina Campos', nombres: 'Jorge Luis', genero: 'MASCULINO', fecha_nacimiento: '1989-05-22', tipo_contrato: 'TERCERO' },
    { id: 12, dni: '70000012', apellidos: 'Salazar Peña', nombres: 'Patricia Milagros', genero: 'FEMENINO', fecha_nacimiento: '1993-10-17', tipo_contrato: 'DIRECTO' },
    { id: 13, dni: '70000013', apellidos: 'Aguilar Reyes', nombres: 'Andrés Felipe', genero: 'MASCULINO', fecha_nacimiento: '1997-06-09', tipo_contrato: 'DIRECTO' },
    { id: 14, dni: '70000014', apellidos: 'Navarro Ortiz', nombres: 'Valeria Nicole', genero: 'FEMENINO', fecha_nacimiento: '1998-02-28', tipo_contrato: 'TERCERO' },
    { id: 15, dni: '70000015', apellidos: 'Rojas Castillo', nombres: 'Fernando Javier', genero: 'MASCULINO', fecha_nacimiento: '1990-11-11', tipo_contrato: 'DIRECTO' },
    { id: 16, dni: '70000016', apellidos: 'Guzmán Flores', nombres: 'Andrea Paola', genero: 'FEMENINO', fecha_nacimiento: '1996-04-19', tipo_contrato: 'DIRECTO' },
    { id: 17, dni: '70000017', apellidos: 'Vásquez Romero', nombres: 'Ricardo Manuel', genero: 'MASCULINO', fecha_nacimiento: '1992-07-07', tipo_contrato: 'TERCERO' },
    { id: 18, dni: '70000018', apellidos: 'Cabrera Núñez', nombres: 'Gabriela Alejandra', genero: 'FEMENINO', fecha_nacimiento: '1994-12-23', tipo_contrato: 'DIRECTO' },
    { id: 19, dni: '70000019', apellidos: 'Espinoza Ponce', nombres: 'Óscar Daniel', genero: 'MASCULINO', fecha_nacimiento: '1988-03-16', tipo_contrato: 'DIRECTO' },
    { id: 20, dni: '70000020', apellidos: 'Chávez Medina', nombres: 'Karla Vanessa', genero: 'FEMENINO', fecha_nacimiento: '1999-08-01', tipo_contrato: 'TERCERO' },
    { id: 21, dni: '70000021', apellidos: 'Peña Morales', nombres: 'Héctor Raúl', genero: 'MASCULINO', fecha_nacimiento: '1993-05-13', tipo_contrato: 'DIRECTO' },
    { id: 22, dni: '70000022', apellidos: 'León Vargas', nombres: 'Diana Carolina', genero: 'FEMENINO', fecha_nacimiento: '1997-09-08', tipo_contrato: 'DIRECTO' },
    { id: 23, dni: '70000023', apellidos: 'Cruz Herrera', nombres: 'Alonso Gabriel', genero: 'MASCULINO', fecha_nacimiento: '1991-01-27', tipo_contrato: 'TERCERO' },
    { id: 24, dni: '70000024', apellidos: 'Soto Ramírez', nombres: 'Mónica Patricia', genero: 'FEMENINO', fecha_nacimiento: '1995-06-20', tipo_contrato: 'DIRECTO' },
    { id: 25, dni: '70000025', apellidos: 'Ruiz Torres', nombres: 'Eduardo Martín', genero: 'MASCULINO', fecha_nacimiento: '1996-10-04', tipo_contrato: 'DIRECTO' },
    { id: 26, dni: '70000026', apellidos: 'López García', nombres: 'Camila Andrea', genero: 'FEMENINO', fecha_nacimiento: '1998-12-12', tipo_contrato: 'TERCERO' },
    { id: 27, dni: '70000027', apellidos: 'Díaz Flores', nombres: 'Sebastián José', genero: 'MASCULINO', fecha_nacimiento: '1994-04-06', tipo_contrato: 'DIRECTO' },
    { id: 28, dni: '70000028', apellidos: 'Vega Castro', nombres: 'Luciana Belén', genero: 'FEMENINO', fecha_nacimiento: '1992-08-15', tipo_contrato: 'DIRECTO' },
    { id: 29, dni: '70000029', apellidos: 'Silva Ramos', nombres: 'Martín Alejandro', genero: 'MASCULINO', fecha_nacimiento: '1990-02-09', tipo_contrato: 'TERCERO' },
    { id: 30, dni: '70000030', apellidos: 'Luna Paredes', nombres: 'Natalia Isabel', genero: 'FEMENINO', fecha_nacimiento: '1997-07-29', tipo_contrato: 'DIRECTO' }
  ])
}
