class BaseProvider {
  constructor(model) {
    this.model = model;
  }

  create(data, options = {}) {
    return this.model.create(data, options);
  }

  findOne(filter = {}, projection = null, options = {}) {
    return this.model.findOne(filter, projection, options);
  }

  findById(id, projection = null, options = {}) {
    return this.model.findById(id, projection, options);
  }

  find(filter = {}, projection = null, options = {}) {
    return this.model.find(filter, projection, options);
  }

  updateOne(filter = {}, update = {}, options = {}) {
    return this.model.findOneAndUpdate(filter, update, {
      new: true,
      runValidators: true,
      ...options,
    });
  }

  deleteOne(filter = {}, options = {}) {
    return this.model.findOneAndDelete(filter, options);
  }
}

export default BaseProvider;
