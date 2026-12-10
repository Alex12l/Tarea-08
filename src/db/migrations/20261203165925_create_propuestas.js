
exports.up = (knex) =>
  knex.schema.createTable('propuestas', (table) => {
    table.increments('id').primary()
    table.integer('candidato_id').unsigned().notNullable()
    table.string('descripcion', 255).notNullable()

    table.foreign('candidato_id').references('id').inTable('candidatos').onDelete('CASCADE')
  })

exports.down = (knex) => knex.schema.dropTableIfExists('propuestas')
