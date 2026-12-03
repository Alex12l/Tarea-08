
exports.up = (knex) =>
  knex.schema.createTable('personas', (table) => {
    table.increments('id').primary()
    table.string('dni', 8).notNullable().unique()
    table.string('apellidos', 100).notNullable()
    table.string('nombres', 100).notNullable()
    table.enu('genero', ['MASCULINO', 'FEMENINO']).notNullable()
    table.date('fecha_nacimiento').notNullable()
    table.enu('tipo_contrato', ['DIRECTO', 'TERCERO']).notNullable()
  })

exports.down = (knex) => knex.schema.dropTableIfExists('personas')
