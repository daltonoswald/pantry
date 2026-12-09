import Header from '../../components/header/Header';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { GoPlusCircle } from 'react-icons/go';
import { MdClose } from 'react-icons/md';
import ImageUpload from '../../components/ImageUpload';
import './newRecipe.css';
import { useToast } from '../../components/toast/ToastContext';
import { useAuth } from '../../context/AuthContext';
import PageTitle from '../../components/PageTitle';
import { apiFetch } from '../../utils/api.js';

export default function NewRecipe() {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imageUrl, setImageUrl] = useState(null);
    const [ingredientList, setIngredientList] = useState([
        { ingredient: '', ingredientNote: '', unitAmount: '', unit: 'tsp' },
    ]);
    const [steps, setSteps] = useState(['']);
    const { showToast } = useToast();
    const { token, refreshUser } = useAuth();

    const cookingUnits = ['tsp', 'tbsp', 'fl oz', 'cup', 'pt', 'qt', 'gal', 'ml', 'l', 'oz', 'lb', 'g', 'kg', 'count'];

    const handleUnitAmountChange = (e, index) => {
        const { name, value } = e.target;
        const list = [...ingredientList];
        list[index][name] = value;
        setIngredientList(list);
    };

    const handleUnitChange = (e, index) => {
        const { name, value } = e.target;
        const list = [...ingredientList];
        list[index][name] = value;
        setIngredientList(list);
    };

    const handleIngredientChange = (e, index) => {
        const { name, value } = e.target;
        const list = [...ingredientList];
        list[index][name] = value;
        setIngredientList(list);
    };
    const handleIngredientNoteChange = (e, index) => {
        const { name, value } = e.target;
        const list = [...ingredientList];
        list[index][name] = value;
        setIngredientList(list);
    };

    const handleAddIngredient = () => {
        setIngredientList([
            ...ingredientList,
            {
                ingredient: '',
                ingredientNote: '',
                unitAmount: '',
                unit: 'tsp',
            },
        ]);
    };

    const handleRemoveIngredient = (index) => {
        const list = [...ingredientList];
        list.splice(index, 1);
        setIngredientList(list);
    };

    const handleStepChange = (e, index) => {
        const list = [...steps];
        list[index] = e.target.value;
        setSteps(list);
    };

    const handleAddStep = () => setSteps([...steps, '']);

    const handleRemoveStep = (index) => {
        const list = [...steps];
        list.splice(index, 1);
        setSteps(list);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const tagList = e.target.tags.value
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);
        const form = e.currentTarget;
        setIsSubmitting(true);

        const { ok, data } = await apiFetch('/recipe/new-recipe', {
            method: 'POST',
            token: token,
            body: {
                title: form.title.value,
                description: form.description.value,
                imageUrl: imageUrl,
                servings: form.servings.value,
                cookTime: form.cookTime.value,
                ingredientList: ingredientList,
                steps: steps,
                tags: tagList,
            },
        });

        setIsSubmitting(false);
        if (ok) {
            showToast(data.message);
            navigate(`/recipe/${data.recipe.id}`);
            refreshUser();
        } else showToast(data.message || data.error, { type: 'error', duration: 5000 });
    };

    return (
        <div className='app'>
            <PageTitle title='New recipe' />
            <Header />
            <div className='new-recipe-container'>
                <form className='new-recipe-form' onSubmit={handleSubmit}>
                    <div className='form-group'>
                        <ImageUpload
                            onUpload={(url) => {
                                setImageUrl(url);
                            }}
                        />
                    </div>
                    <div className='form-group'>
                        <label htmlFor='title' className='form-label'>
                            Recipe Title
                        </label>
                        <input
                            type='text'
                            id='title'
                            name='title'
                            placeholder='e.g. Sourdough Pizza'
                            className='form-input'
                            required
                        />
                    </div>
                    <div className='form-group'>
                        <label htmlFor='description' className='form-label'>
                            Description
                        </label>
                        <input
                            type='text'
                            id='description'
                            name='description'
                            placeholder='Share a quick description of your creation'
                            className='form-input'
                            required
                        />
                    </div>
                    <div className='new-recipe-block-container'>
                        <div className='new-recipe-block'>
                            <label htmlFor='cookTime' className='form-block-label'>
                                Cook (mins)
                            </label>
                            <input
                                type='number'
                                id='cookTime'
                                name='cookTime'
                                defaultValue={25}
                                className='form-block-input'
                                required
                            />
                        </div>
                        <div className='new-recipe-block'>
                            <label htmlFor='servings' className='form-block-label'>
                                Servings
                            </label>
                            <input
                                type='number'
                                id='servings'
                                name='servings'
                                defaultValue={4}
                                className='form-block-input'
                                required
                            />
                        </div>
                    </div>
                    <div className='form-ingredient-container'>
                        <div className='form-ingredient-title-container'>
                            <h2 className='form-title'>Ingredients</h2>
                            <p className='add-ingredient' onClick={handleAddIngredient}>
                                <GoPlusCircle /> Add Ingredient
                            </p>
                        </div>
                        <div className='form-group-ingredient-container'>
                            {ingredientList.map((ingredient, index) => (
                                <div className='form-group-ingredient'>
                                    <input
                                        type='number'
                                        name='unitAmount'
                                        id='unitAmount'
                                        className='form-input'
                                        step='0.25'
                                        onChange={(e) => handleUnitAmountChange(e, index)}
                                        min={0}
                                        defaultValue={0}
                                        required
                                    />
                                    <select
                                        onChange={(e) => handleUnitChange(e, index)}
                                        name='unit'
                                        className='form-input'
                                        required
                                    >
                                        {cookingUnits.map((unit) => (
                                            <option key={unit} name='unit' defaultValue={'tsp'} value={unit} required>
                                                {unit}
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        type='text'
                                        name='ingredientNote'
                                        id='ingredientNote'
                                        className='form-input'
                                        value={ingredient.ingredientNote}
                                        onChange={(e) => handleIngredientNoteChange(e, index)}
                                        placeholder='Notes (diced, thin-sliced, etc.)'
                                    />
                                    <input
                                        type='text'
                                        name='ingredient'
                                        id='ingredient'
                                        className='form-input form-ingredient-input'
                                        value={ingredient.ingredient}
                                        onChange={(e) => handleIngredientChange(e, index)}
                                        placeholder='Ingredient name...'
                                        required
                                    />
                                    {/* <p onClick={() => handleRemoveIngredient(index)}>&times;</p> */}
                                    <MdClose
                                        onClick={() => handleRemoveIngredient(index)}
                                        className='form-ingredient-delete'
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className='form-method-container'>
                        <div className='form-method-title-container'>
                            <h2 className='form-title'>Method</h2>
                            <p className='add-step' onClick={handleAddStep}>
                                <GoPlusCircle /> Add Step
                            </p>
                        </div>
                        <div className='form-group-step-container'>
                            {steps.map((step, index) => (
                                <div className='form-group-step'>
                                    <p className='recipe-step-counter'>{index + 1}</p>
                                    <input
                                        type='textarea'
                                        rows={2}
                                        value={step}
                                        className='form-input'
                                        onChange={(e) => handleStepChange(e, index)}
                                        placeholder={`Step ${index + 1}`}
                                        required
                                    />
                                    <MdClose onClick={() => handleRemoveStep(index)} className='form-step-delete' />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className='form-group'>
                        <label htmlFor='tags' className='form-label'>
                            Tags (seperate with commas)
                        </label>
                        <input
                            type='text'
                            id='tags'
                            name='tags'
                            placeholder='breakfast, lunch, dinner'
                            className='form-input'
                            required
                        />
                    </div>
                    <div className='form-group'>
                        <button className='submit-button' type='submit' disabled={isSubmitting}>
                            Create Recipe
                        </button>
                    </div>
                    {/* {message && (
                        <Alert message={message} />
                    )} */}
                </form>
            </div>
        </div>
    );
}
