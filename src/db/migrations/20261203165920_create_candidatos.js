
exports.up = (knex) =>
  knex.schema.createTable('candidatos', (table) => {
    table.increments('id').primary()
    table.integer('proceso_id').unsigned().notNullable()
    table.string('nombre', 100).notNullable()
    table.string('slogan', 255).notNullable()

    table.foreign('proceso_id').references('id').inTable('procesos').onDelete('CASCADE')
  })

exports.down = (knex) => knex.schema.dropTableIfExists('candidatos')
