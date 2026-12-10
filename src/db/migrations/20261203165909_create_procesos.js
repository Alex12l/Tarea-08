
exports.up = (knex) =>
  knex.schema.createTable('procesos', (table) => {
    table.increments('id').primary()
    table.dateTime('fecha_creacion').notNullable().defaultTo(knex.fn.now())
    table.string('objetivo', 255).notNullable()
    table.string('periodo', 50).notNullable()
    table.date('fecha_eleccion').notNullable()
    table.time('hora_inicio').notNullable()
    table.time('hora_fin').notNullable()
    table.enu('estado', ['PENDIENTE', 'ACTIVO', 'FINALIZADO']).defaultTo('PENDIENTE')
  })

exports.down = (knex) => knex.schema.dropTableIfExists('procesos')
